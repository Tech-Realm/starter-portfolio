// Writes every page from content.js. No dependencies.
//   node scripts/build.mjs          write the files
//   node scripts/build.mjs --check  exit 1 if any file on disk is out of date
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import data from "../content.js";
import { CSP, homePage, projectPage, projectShell, notFoundPage } from "../assets/render.js";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Every generated file, as a map of path to text.
export function outputs() {
  const out = {
    "index.html": homePage(data),
    "project.html": projectShell(data),
    "404.html": notFoundPage(data),
    "_headers":
      `/*\n  Content-Security-Policy: ${CSP}; frame-ancestors 'none'\n  X-Content-Type-Options: nosniff\n` +
      `  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  X-Frame-Options: DENY\n`,
  };
  for (const p of data.projects) out[`work/${p.slug}.html`] = projectPage(data, p);
  const site = data.site.url.replace(/\/$/, "");
  out["robots.txt"] = "User-agent: *\nAllow: /\n" + (site ? `Sitemap: ${site}/sitemap.xml\n` : "");
  if (site) {
    const pages = ["", ...data.projects.map((p) => `work/${p.slug}.html`)];
    out["sitemap.xml"] =
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      pages.map((p) => `  <url><loc>${site}/${p}</loc></url>\n`).join("") + `</urlset>\n`;
  }
  return out;
}

// Case-study pages on disk whose project is no longer in content.js.
export function orphans() {
  const dir = join(root, "work");
  if (!existsSync(dir)) return [];
  const keep = new Set(data.projects.map((p) => `${p.slug}.html`));
  return readdirSync(dir).filter((f) => f.endsWith(".html") && !keep.has(f)).map((f) => `work/${f}`);
}

export function stale() {
  const out = outputs();
  const read = (f) => (existsSync(join(root, f)) ? readFileSync(join(root, f), "utf8") : null);
  return [...Object.keys(out).filter((f) => read(f) !== out[f]), ...orphans()];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    const old = stale();
    if (old.length) {
      console.error("Out of date (run `node scripts/build.mjs`):\n  " + old.join("\n  "));
      process.exit(1);
    }
    console.log("build is up to date");
  } else {
    const out = outputs();
    for (const [file, text] of Object.entries(out)) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), text);
    }
    for (const file of orphans()) unlinkSync(join(root, file));
    console.log(`built ${Object.keys(out).length} files from content.js`);
  }
}
