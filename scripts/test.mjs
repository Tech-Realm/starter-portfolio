// `npm test`. Dependency-free checks over the built site, plus logic tests for the contact form.
// No network, no browser. Exits 1 on the first run with any failure.
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { join, dirname, normalize } from "node:path";
import assert from "node:assert/strict";
import data from "../content.js";
import { CSP } from "../assets/render.js";
import { root, outputs, stale } from "./build.mjs";
import { validate, buildPayload, mailtoHref, send, ENDPOINT } from "../assets/contact.js";

const failures = [];
let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  ok    ${name}`);
  } catch (err) {
    failures.push(name);
    console.log(`  FAIL  ${name}\n        ${String(err.message).split("\n").join("\n        ")}`);
  }
}
const read = (file) => readFileSync(join(root, file), "utf8");
const pages = Object.keys(outputs()).filter((f) => f.endsWith(".html"));
const html = Object.fromEntries(pages.map((f) => [f, read(f)]));

// Every start tag in a document as { tag, attrs }.
function tags(source) {
  const out = [];
  for (const m of source.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<([a-zA-Z][\w-]*)((?:\s+[^\s"'<>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>]+))?)*)\s*\/?>/g)) {
    const attrs = {};
    for (const a of m[2].matchAll(/([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/g)) {
      attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? "";
    }
    out.push({ tag: m[1].toLowerCase(), attrs });
  }
  return out;
}
const isExternal = (u) => /^(https?:)?\/\//i.test(u);

console.log("build");
check("generated files match content.js (run `node scripts/build.mjs` if not)", () => {
  assert.deepEqual(stale(), []);
});
check("every project has a unique, address-safe slug and a page", () => {
  const slugs = data.projects.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length, "duplicate slug");
  for (const s of slugs) {
    assert.match(s, /^[a-z0-9]+(-[a-z0-9]+)*$/, `bad slug "${s}"`);
    assert.ok(existsSync(join(root, "work", `${s}.html`)), `work/${s}.html missing`);
  }
});
check("each case study carries the fields the template needs", () => {
  for (const p of data.projects) {
    for (const key of ["title", "summary", "year", "role", "client"]) assert.ok(p[key], `${p.slug}: ${key} missing`);
    for (const key of ["stack", "tags", "problem", "approach", "outcome", "results"]) {
      assert.ok(Array.isArray(p[key]) && p[key].length, `${p.slug}: ${key} is empty`);
    }
  }
});

console.log("links and assets");
check("all local links, anchors and assets resolve", () => {
  const missing = [];
  for (const [file, source] of Object.entries(html)) {
    for (const { attrs } of tags(source)) {
      for (const key of ["href", "src"]) {
        const value = attrs[key];
        if (value === undefined || isExternal(value) || /^(mailto:|tel:|data:)/.test(value)) continue;
        const [path, hash] = value.split("#");
        // 404.html may use absolute links when site.root is set; resolve those from the repo root.
        let target = path === "" ? file : path.startsWith("/") ? path.slice(1) : normalize(join(dirname(file), path.split("?")[0]));
        if (target === "." || target === "") target = "index.html";
        const full = join(root, target);
        const resolved = existsSync(full) && statSync(full).isDirectory() ? join(target, "index.html") : target;
        if (!existsSync(join(root, resolved))) { missing.push(`${file}: ${value}`); continue; }
        if (hash && resolved.endsWith(".html")) {
          const there = html[resolved] ?? read(resolved);
          const local = resolved === "project.html" || there.includes(`id="${hash}"`);
          if (!local) missing.push(`${file}: no #${hash} in ${resolved}`);
        }
      }
    }
  }
  assert.deepEqual(missing, []);
});
check("no external requests (scripts, styles, fonts, images, imports)", () => {
  const found = [];
  for (const [file, source] of Object.entries(html)) {
    for (const { tag, attrs } of tags(source)) {
      const url = tag === "a" ? "" : attrs.src || (tag !== "meta" && attrs.href) || "";
      if (isExternal(url)) found.push(`${file}: <${tag}> loads ${url}`);
    }
  }
  for (const file of readdirSync(join(root, "assets")).filter((f) => /\.(css|js)$/.test(f)).map((f) => `assets/${f}`).concat("content.js")) {
    const source = read(file);
    for (const m of source.matchAll(/url\(\s*["']?([^"')]+)/g)) if (isExternal(m[1])) found.push(`${file}: url(${m[1]})`);
    for (const m of source.matchAll(/@import\s+["']([^"']+)|(?:import|from)\s*\(?\s*["']([^"']+)["']/g)) {
      if (isExternal(m[1] || m[2])) found.push(`${file}: imports ${m[1] || m[2]}`);
    }
  }
  assert.deepEqual(found, []);
});
check("first load stays under 300 KB and og.png under 150 KB", () => {
  const first = ["index.html", "assets/site.css", "assets/boot.js", "assets/main.js", "assets/contact.js", "favicon.svg",
    "assets/fonts/bricolage-grotesque.woff2", "assets/fonts/newsreader.woff2"];
  const bytes = first.reduce((sum, f) => sum + statSync(join(root, f)).size, 0);
  assert.ok(bytes < 300 * 1024, `first load is ${Math.round(bytes / 1024)} KB`);
  assert.ok(existsSync(join(root, "og.png")), "og.png missing");
  assert.ok(statSync(join(root, "og.png")).size < 150 * 1024, "og.png is over 150 KB");
});

console.log("security");
check("every page has the CSP meta tag, and _headers repeats it", () => {
  for (const [file, source] of Object.entries(html)) {
    const meta = tags(source).find((t) => t.tag === "meta" && (t.attrs["http-equiv"] || "").toLowerCase() === "content-security-policy");
    assert.ok(meta, `${file}: no CSP meta`);
    assert.equal(meta.attrs.content, CSP, `${file}: CSP differs from assets/render.js`);
  }
  assert.ok(!/unsafe-inline|unsafe-eval/.test(CSP), "CSP allows unsafe code");
  assert.ok(read("_headers").includes(CSP), "_headers CSP differs");
});
check("no inline scripts, inline styles or inline event handlers", () => {
  const found = [];
  for (const [file, source] of Object.entries(html)) {
    for (const { tag, attrs } of tags(source)) {
      if (tag === "script" && !attrs.src) found.push(`${file}: inline <script>`);
      if (tag === "style") found.push(`${file}: <style> block`);
      if ("style" in attrs) found.push(`${file}: style attribute on <${tag}>`);
      for (const key of Object.keys(attrs)) if (/^on[a-z]+$/.test(key)) found.push(`${file}: ${key} on <${tag}>`);
      if (/^javascript:/i.test(attrs.href || "")) found.push(`${file}: javascript: link`);
    }
  }
  assert.deepEqual(found, []);
});
check("no key-shaped strings in the published files", () => {
  const files = [...pages, "content.js", ...readdirSync(join(root, "assets")).filter((f) => /\.(js|css)$/.test(f)).map((f) => `assets/${f}`)];
  for (const f of files) assert.ok(!/(sk-|sk_live_|pk_live_|rk_live_)[A-Za-z0-9]{16,}/.test(read(f)), `${f} contains a key-shaped string`);
});

console.log("accessibility");
check("images have alt text and dimensions; drawings are labelled or hidden", () => {
  const found = [];
  for (const [file, source] of Object.entries(html)) {
    for (const { tag, attrs } of tags(source)) {
      if (tag === "img") {
        if (!("alt" in attrs)) found.push(`${file}: <img> without alt (${attrs.src})`);
        if (!attrs.width || !attrs.height) found.push(`${file}: <img> without width/height (${attrs.src})`);
      }
      if (tag === "svg") {
        const labelled = attrs.role === "img" && attrs["aria-label"];
        if (!labelled && attrs["aria-hidden"] !== "true") found.push(`${file}: <svg> neither labelled nor aria-hidden`);
        if (!attrs.viewbox && !(attrs.width && attrs.height)) found.push(`${file}: <svg> without viewBox or size`);
      }
    }
  }
  assert.deepEqual(found, []);
});
check("one h1 per page and no skipped heading levels", () => {
  for (const [file, source] of Object.entries(html)) {
    const levels = tags(source).filter((t) => /^h[1-6]$/.test(t.tag)).map((t) => Number(t.tag[1]));
    assert.equal(levels.filter((l) => l === 1).length, 1, `${file}: needs exactly one h1`);
    assert.equal(levels[0], 1, `${file}: first heading is not h1`);
    levels.forEach((l, i) => assert.ok(i === 0 || l - levels[i - 1] <= 1, `${file}: h${levels[i - 1]} is followed by h${l}`));
  }
});
check("every form control has a label, every page has lang, title and description", () => {
  for (const [file, source] of Object.entries(html)) {
    const all = tags(source);
    const labelled = new Set(all.filter((t) => t.tag === "label" && t.attrs.for).map((t) => t.attrs.for));
    for (const t of all) {
      if (!["input", "textarea", "select"].includes(t.tag) || t.attrs.type === "radio" || t.attrs.type === "hidden") continue;
      assert.ok(labelled.has(t.attrs.id), `${file}: <${t.tag} name="${t.attrs.name}"> has no label`);
    }
    assert.ok(all.find((t) => t.tag === "html")?.attrs.lang, `${file}: no lang`);
    assert.match(source, /<title>[^<]+<\/title>/, `${file}: no title`);
    assert.ok(all.some((t) => t.tag === "meta" && t.attrs.name === "description" && t.attrs.content), `${file}: no description`);
  }
});

console.log("contact form logic");
const good = { name: "  Sam Example ", email: "sam@example.com", topic: "A design system", message: "We have a dispatch board nobody can read." };
check("valid input passes and is trimmed", () => {
  const r = validate(good);
  assert.equal(r.ok, true);
  assert.deepEqual(r.errors, {});
  assert.equal(r.values.name, "Sam Example");
});
check("empty form reports all three required fields", () => {
  const r = validate({});
  assert.equal(r.ok, false);
  assert.deepEqual(Object.keys(r.errors), ["name", "email", "message"]);
});
check("bad email addresses are rejected, good ones accepted", () => {
  for (const email of ["sam", "sam@", "sam@example", "sam example@example.com", "@example.com"]) {
    assert.ok(validate({ ...good, email }).errors.email, `accepted "${email}"`);
  }
  for (const email of ["sam@example.com", "s.a+m@mail.example.co"]) {
    assert.equal(validate({ ...good, email }).errors.email, undefined, `rejected "${email}"`);
  }
});
check("message length limits are enforced", () => {
  assert.ok(validate({ ...good, message: "Too short" }).errors.message);
  assert.ok(validate({ ...good, message: "x".repeat(2001) }).errors.message);
  assert.equal(validate({ ...good, message: "x".repeat(2000) }).ok, true);
});
check("payload has exactly the documented shape", () => {
  const payload = buildPayload(validate(good).values, new Date("2026-01-02T03:04:05.000Z"));
  assert.deepEqual(payload, {
    name: "Sam Example",
    email: "sam@example.com",
    topic: "A design system",
    message: "We have a dispatch board nobody can read.",
    source: "portfolio-contact-form",
    sentAt: "2026-01-02T03:04:05.000Z",
  });
  assert.equal(buildPayload({ ...validate(good).values, topic: "" }).topic, "Not specified");
});
check("mailto fallback carries the encoded subject and body", () => {
  const href = mailtoHref("me@example.com", buildPayload(validate({ ...good, message: "Tables & charts, 100% of them?" }).values));
  assert.ok(href.startsWith("mailto:me@example.com?subject=A%20design%20system%3A%20Sam%20Example&body="));
  assert.ok(href.includes("Tables%20%26%20charts%2C%20100%25%20of%20them%3F"));
  assert.ok(!/[\s&]body=.*[ \n]/.test(href), "body is not fully encoded");
});
check("the shipped template is in demo mode and demo mode never calls the network", () => {
  assert.equal(ENDPOINT, "", "ENDPOINT should ship empty");
});

const payload = buildPayload(validate(good).values);
let called = 0;
const demo = await send(payload, "", () => { called++; });
const calls = [];
const live = await send(payload, "https://forms.example.test/hook", async (url, init) => { calls.push([url, init]); return { ok: true, status: 200 }; });
let failed = null;
try { await send(payload, "https://forms.example.test/hook", async () => ({ ok: false, status: 500 })); } catch (err) { failed = err; }
check("send(): demo returns without a request; live posts JSON; a 500 throws", () => {
  assert.deepEqual(demo, { mode: "demo" });
  assert.equal(called, 0);
  assert.deepEqual(live, { mode: "sent" });
  assert.equal(calls[0][0], "https://forms.example.test/hook");
  assert.equal(calls[0][1].method, "POST");
  assert.deepEqual(JSON.parse(calls[0][1].body), payload);
  assert.ok(failed instanceof Error);
});

console.log(`\n${passed} passed, ${failures.length} failed`);
process.exit(failures.length ? 1 : 0);
