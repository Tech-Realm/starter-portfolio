// Behaviour for every page. No dependencies. Each block is independent and
// returns early when its markup is not on the page. Nothing here is needed to read the site.
import { ENDPOINT, validate, buildPayload, mailtoHref, send } from "./contact.js";

const root = document.documentElement;
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- theme toggle: follows the system until the visitor chooses ---------- */
function initTheme() {
  const btn = $("[data-theme-toggle]");
  if (!btn) return;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const current = () => root.dataset.theme || (system.matches ? "dark" : "light");
  const label = () => btn.setAttribute("aria-label", `Switch to ${current() === "dark" ? "light" : "dark"} theme`);
  btn.hidden = false;
  btn.addEventListener("click", () => {
    const next = current() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    label();
  });
  system.addEventListener("change", label);
  label();
}

/* ---------- pill header: away on scroll down, back on scroll up ---------- */
function initPill() {
  const pill = $("[data-pill]");
  if (!pill) return;
  let last = scrollY, queued = false;
  addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      if (Math.abs(y - last) > 6) {
        pill.classList.toggle("is-away", y > last && y > 160);
        last = y;
      }
      queued = false;
    });
  }, { passive: true });
  pill.addEventListener("focusin", () => pill.classList.remove("is-away"));
}

/* ---------- selected work: one preview follows the pointer over the list ---------- */
function initPreview() {
  const list = $("[data-worklist]"), box = $("[data-preview]");
  if (!list || !box) return;
  const wide = matchMedia("(hover: hover) and (min-width: 900px)");
  const items = $$(".preview__item", box);
  let x = 0, y = 0, tx = 0, ty = 0, on = false, frame = 0;

  const tick = () => {
    const k = reduce.matches ? 1 : 0.16;
    x += (tx - x) * k;
    y += (ty - y) * k;
    const lean = Math.max(-7, Math.min(7, (tx - x) * 0.05));
    box.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`;
    frame = on || Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
  };
  const aim = (px, py) => {
    tx = Math.min(px, innerWidth - box.offsetWidth - 48);
    ty = Math.max(py, box.offsetHeight * 0.62);
  };
  const show = (row) => {
    for (const item of items) item.classList.toggle("is-on", item.dataset.slug === row.dataset.slug);
    box.classList.add("is-on");
    if (!on) { x = tx; y = ty; }
    on = true;
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const hide = () => { on = false; box.classList.remove("is-on"); };

  list.addEventListener("pointermove", (e) => {
    if (!wide.matches || e.pointerType === "touch") return;
    const row = e.target.closest(".row");
    aim(e.clientX, e.clientY);
    row ? show(row) : hide();
  });
  list.addEventListener("pointerleave", hide);
  list.addEventListener("focusin", (e) => {
    const row = e.target.closest(".row");
    if (!row || !wide.matches || !row.matches(":focus-visible")) return;
    const r = row.getBoundingClientRect();
    aim(r.left + r.width * 0.55, r.top + r.height / 2);
    show(row);
  });
  list.addEventListener("focusout", hide);
  addEventListener("scroll", () => { if (on && !list.matches(":hover, :focus-within")) hide(); }, { passive: true });
}

/* ---------- all work: filter by tag ---------- */
function initFilter() {
  const bar = $("[data-filters]"), grid = $("[data-grid]");
  if (!bar || !grid) return;
  const cards = $$("li", grid), status = $("[data-filter-status]");

  bar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn || btn.getAttribute("aria-pressed") === "true") return;
    const tag = btn.dataset.filter;
    const apply = () => {
      for (const b of $$("[data-filter]", bar)) b.setAttribute("aria-pressed", String(b === btn));
      for (const li of cards) li.hidden = tag !== "all" && !li.dataset.tags.split(" ").includes(tag);
    };
    if (document.startViewTransition && !reduce.matches) {
      // Named cards glide to their new places instead of jumping.
      cards.forEach((li, i) => (li.style.viewTransitionName = `card-${i}`));
      root.classList.add("vt-local");
      document.startViewTransition(apply).finished.finally(() => {
        cards.forEach((li) => (li.style.viewTransitionName = ""));
        root.classList.remove("vt-local");
      });
    } else apply();
    const shown = cards.filter((li) => tag === "all" || li.dataset.tags.split(" ").includes(tag)).length;
    if (status) status.textContent = `Showing ${shown} of ${cards.length} projects.`;
  });
}

/* ---------- line-by-line masked reveal for headings marked data-lines ---------- */
function initLines() {
  if (reduce.matches || !("IntersectionObserver" in window)) return;
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      seen.unobserve(el);
      el.classList.add("is-in");
      // Put the plain text back afterwards so the heading can re-wrap when the window is resized.
      setTimeout(() => {
        el.textContent = el.dataset.text;
        el.classList.remove("lines-ready", "is-in");
      }, 1000 + el.children.length * 90);
    }
  }, { rootMargin: "0px 0px -12% 0px" });

  for (const el of $$("[data-lines]")) {
    if (el.getBoundingClientRect().top < innerHeight) continue; // already on screen: leave it alone
    const text = el.textContent.trim();
    el.dataset.text = text;
    // Measure where the browser breaks the lines, then wrap each line in a mask.
    el.textContent = "";
    const words = text.split(/\s+/).map((w) => {
      const span = document.createElement("span");
      span.textContent = w;
      el.append(span, " ");
      return span;
    });
    const lines = [];
    let top = null;
    for (const span of words) {
      if (span.offsetTop !== top) { lines.push([]); top = span.offsetTop; }
      lines[lines.length - 1].push(span.textContent);
    }
    el.textContent = "";
    lines.forEach((line, i) => {
      const mask = document.createElement("span"), inner = document.createElement("span");
      mask.className = "line";
      inner.className = "line__in";
      inner.style.setProperty("--i", i);
      inner.textContent = line.join(" ");
      mask.append(inner);
      el.append(mask, " ");
    });
    el.classList.add("lines-ready");
    seen.observe(el);
  }
}

/* ---------- split-flap board for the result numbers ---------- */
const DIGITS = "0123456789", UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", LOWER = UPPER.toLowerCase();

// The characters a cell flips through before it lands on `target`.
function flapSteps(target, index) {
  const set = [DIGITS, UPPER, LOWER].find((s) => s.includes(target));
  if (!set) return [target];
  const count = Math.min(4 + index * 2, 9);
  const end = set.indexOf(target);
  return Array.from({ length: count + 1 }, (_, i) => set[(end - count + i + set.length * 2) % set.length]);
}

function initFlaps() {
  const boards = $$("[data-flap]");
  if (!boards.length || reduce.matches || !("IntersectionObserver" in window)) return;

  const run = (board) => {
    $$(".flap__glyph", board).forEach((glyph, i) => {
      const steps = flapSteps(glyph.dataset.to, i);
      steps.forEach((ch, n) => {
        setTimeout(() => {
          glyph.classList.remove("is-flip");
          void glyph.offsetWidth; // restart the keyframes
          glyph.classList.add("is-flip");
          setTimeout(() => (glyph.textContent = ch), 65);
        }, i * 90 + n * 95);
      });
    });
  };
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      seen.unobserve(entry.target);
      run(entry.target);
    }
  }, { threshold: 0.6 });

  for (const board of boards) {
    const text = board.textContent.trim();
    const spoken = document.createElement("span");
    spoken.className = "vh";
    spoken.textContent = text;
    board.textContent = "";
    board.append(spoken);
    [...text].forEach((ch, i) => {
      const cell = document.createElement("span"), glyph = document.createElement("span");
      cell.className = "flap__cell";
      cell.setAttribute("aria-hidden", "true");
      glyph.className = "flap__glyph";
      glyph.dataset.to = ch;
      glyph.textContent = ch;
      cell.append(glyph);
      board.append(cell);
      // Fix the width at the final character so the row does not shift while it flips.
      cell.style.width = `${cell.getBoundingClientRect().width}px`;
      glyph.textContent = flapSteps(ch, i)[0];
    });
    seen.observe(board);
  }
}

/* ---------- case study: mark the current step in the sticky rail ---------- */
function initRail() {
  const rail = $("[data-rail]");
  if (!rail || !("IntersectionObserver" in window)) return;
  const links = $$(".rail__nav a", rail);
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const a of links) a.classList.toggle("is-on", a.getAttribute("href") === `#${entry.target.id}`);
    }
  }, { rootMargin: "-30% 0px -50% 0px" });
  $$(".step", rail).forEach((step) => seen.observe(step));
}

/* ---------- marquee: only runs while it is on screen ---------- */
function initMarquee() {
  const strip = $("[data-marquee]");
  if (!strip) return;
  if (!("IntersectionObserver" in window)) return strip.classList.add("is-in");
  new IntersectionObserver(([entry]) => strip.classList.toggle("is-in", entry.isIntersecting)).observe(strip);
}

/* ---------- contact form ---------- */
function initContact() {
  const form = $("[data-contact]"), panel = $("[data-sent]");
  if (!form || !panel) return;
  const button = $("button[type=submit]", form), buttonText = $("span", button);
  const idle = buttonText.textContent;
  const hint = $("[data-form-hint]", form);
  form.noValidate = true; // our own messages instead of the browser's bubbles
  hint.textContent = ENDPOINT ? "" : "Demo form: nothing is sent. You will see the exact payload instead.";

  const mark = (name, message) => {
    const input = form.elements[name], err = $(`[data-err="${name}"]`, form);
    input.setAttribute("aria-invalid", String(Boolean(message)));
    err.textContent = message || "";
    err.hidden = !message;
  };
  form.addEventListener("input", (e) => {
    if (e.target.getAttribute("aria-invalid") === "true") mark(e.target.name, "");
  });

  const COPY = {
    demo: ["Message ready", "This demo has no server, so nothing left your browser. Below is exactly what the form would post. Set ENDPOINT in assets/contact.js to send it for real."],
    sent: ["Message sent", "Thank you. I reply within two working days. This is what was sent:"],
    failed: ["Message not sent", "The form could not reach the server. Your message is safe below, and the button sends it from your own email app."],
  };
  const show = (mode, payload) => {
    $("[data-sent-title]", panel).textContent = COPY[mode][0];
    $("[data-sent-text]", panel).textContent = COPY[mode][1];
    $("[data-sent-payload]", panel).textContent = JSON.stringify(payload, null, 2);
    $("[data-sent-mail]", panel).href = mailtoHref(form.dataset.to, payload);
    form.hidden = true;
    panel.hidden = false;
    panel.focus();
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const result = validate(Object.fromEntries(new FormData(form)));
    for (const name of ["name", "email", "message"]) mark(name, result.errors[name]);
    if (!result.ok) {
      form.elements[Object.keys(result.errors)[0]].focus();
      return;
    }
    const payload = buildPayload(result.values);
    button.disabled = true;
    buttonText.textContent = "Sending…";
    try {
      show((await send(payload)).mode, payload);
    } catch {
      show("failed", payload);
    } finally {
      button.disabled = false;
      buttonText.textContent = idle;
    }
  });

  $("[data-sent-again]", panel).addEventListener("click", () => {
    form.reset();
    panel.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
}

/* ---------- page transitions ----------
   Browsers with cross-page view transitions do the work from CSS (@view-transition in site.css).
   Here we only name the clicked cover so it grows into the case-study cover, and give other
   browsers a short fade-out before the next page loads. */
function initTransitions() {
  const native = "CSSViewTransitionRule" in window;
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname === location.pathname || reduce.matches) return;

    if (link.dataset.slug) {
      const shown = [...$$(".cover", link), $(".preview.is-on .preview__item.is-on")].find((c) => c && c.getClientRects().length);
      if (shown) {
        $(".case__cover")?.style.setProperty("view-transition-name", "none");
        (shown.closest(".row__cover, .card__cover, .next__cover, .fan__card, .preview") || shown).style.viewTransitionName = "cover";
      }
    }
    if (!native) {
      e.preventDefault();
      root.classList.add("is-leaving");
      setTimeout(() => (location.href = link.href), 200);
    }
  });
  // Coming back from the back/forward cache: undo anything set on the way out.
  addEventListener("pageshow", () => {
    root.classList.remove("is-leaving");
    for (const el of $$(".row__cover, .card__cover, .next__cover, .fan__card, .preview, .case__cover")) el.style.viewTransitionName = "";
  });
}

initTheme();
initPill();
initPreview();
initFilter();
initFlaps();
initRail();
initMarquee();
initContact();
initTransitions();
// Line breaks depend on the web font, so split headings only once it is in.
(document.fonts?.ready ?? Promise.resolve()).then(initLines);
