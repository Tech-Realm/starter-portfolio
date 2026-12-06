// Templates. Pure functions from the content object to HTML strings.
// Used twice: by scripts/build.mjs (Node) to write the static pages, and by
// assets/project.js (browser) to render project.html?slug=... from the same data.

export const CSP =
  "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; " +
  "connect-src 'self'; form-action 'self' mailto:; base-uri 'none'; object-src 'none'";

export const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const tagId = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const n1 = (n) => Math.round(n * 10) / 10;

/* ---------- generated covers ---------- */

// Small seeded random generator, so a cover is the same on every build.
function seeded(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ART = {
  // Sea lines that grow rougher toward the bottom, with one buoy.
  wave(c, v, rnd) {
    const sun = [[292, 92, 46], [96, 84, 30], [322, 178, 64]][v];
    let out = `<circle cx="${sun[0]}" cy="${sun[1]}" r="${sun[2]}" fill="${c.pop}"/>`;
    const period = [80, 56, 104][v];
    for (let i = 0; i < 11; i++) {
      const y = 112 + i * 19;
      const amp = n1(3 + i * 2.1);
      const x0 = -period - ((i * 17 + v * 9) % period);
      let d = `M${x0} ${y}q${period / 4} ${-amp} ${period / 2} 0`;
      for (let x = x0 + period / 2; x < 420; x += period / 2) d += `t${period / 2} 0`;
      out += `<path d="${d}" fill="none" stroke="${i === 4 + v ? c.alt : c.fg}" stroke-width="${i === 4 + v ? 7 : 2.4}"/>`;
    }
    return out;
  },

  // A 4 by 3 board of simple solids: quarter discs, discs, bars.
  blocks(c, v, rnd) {
    const ink = [c.fg, c.pop, c.alt, c.fg];
    let out = "";
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const x = col * 100, y = row * 100;
        const kind = Math.floor(rnd() * 5);
        const fill = ink[Math.floor(rnd() * ink.length)];
        const turn = Math.floor(rnd() * 4) * 90;
        const at = `transform="rotate(${turn} ${x + 50} ${y + 50})"`;
        if (kind === 0) out += `<path d="M${x} ${y}h100a100 100 0 0 1-100 100z" fill="${fill}" ${at}/>`;
        else if (kind === 1) out += `<circle cx="${x + 50}" cy="${y + 50}" r="${v === 2 ? 30 : 42}" fill="${fill}"/>`;
        else if (kind === 2) out += `<path d="M${x} ${y + 50}a50 50 0 0 1 100 0z" fill="${fill}" ${at}/>`;
        else if (kind === 3) out += `<path d="M${x} ${y}h100v22h-100zM${x} ${y + 39}h100v22h-100zM${x} ${y + 78}h100v22h-100z" fill="${fill}" ${at}/>`;
        else if (v !== 1) out += `<rect x="${x}" y="${y}" width="100" height="100" fill="${fill}"/>`;
      }
    }
    return out;
  },

  // Columns like a year of meter readings, one of them picked out.
  bars(c, v, rnd) {
    const count = [14, 9, 22][v];
    const gap = [8, 12, 5][v];
    const w = (360 - gap * (count - 1)) / count;
    const pick = Math.floor(rnd() * (count - 4)) + 2;
    let out = "";
    for (let y = 60; y < 280; y += 44) out += `<path d="M20 ${y}h360" stroke="${c.alt}" stroke-width="1.5"/>`;
    let level = 0.45;
    const tops = [];
    for (let i = 0; i < count; i++) {
      level = Math.min(0.95, Math.max(0.12, level + (rnd() - 0.45) * 0.34));
      const h = n1(level * 220);
      const x = n1(20 + i * (w + gap));
      tops.push([n1(x + w / 2), n1(280 - h)]);
      out += `<rect x="${x}" y="${n1(280 - h)}" width="${n1(w)}" height="${h}" fill="${i === pick ? c.pop : c.fg}"/>`;
    }
    if (v !== 1) {
      out += `<path d="M${tops.map((p) => `${p[0]} ${n1(p[1] - 22 - rnd() * 26)}`).join("L")}" fill="none" stroke="${c.pop}" stroke-width="2"/>`;
    }
    return out;
  },

  // A halftone field that swells around one point, like a plant count on a grid.
  dots(c, v, rnd) {
    const fx = [130, 300, 200][v], fy = [190, 90, 150][v];
    const step = [29, 29, 40][v];
    let fg = "", pop = "";
    for (let y = step / 2; y < 300; y += step) {
      for (let x = step / 2 + 3; x < 400; x += step) {
        const dist = Math.hypot(x - fx, y - fy);
        const r = n1(Math.max(1.6, (step / 2 - 1.5) * (1 - dist / 250)));
        const dot = `M${n1(x - r)} ${n1(y)}a${r} ${r} 0 1 0 ${n1(r * 2)} 0a${r} ${r} 0 1 0 ${n1(-r * 2)} 0`;
        if (dist > 72 && dist < 96 && rnd() > 0.35) pop += dot;
        else fg += dot;
      }
    }
    return `<path d="${fg}" fill="${c.fg}"/><path d="${pop}" fill="${c.pop}"/>`;
  },

  // Cropped letters, set far too big, with a rule and a registration dot.
  type(c, v, rnd, p) {
    const word = p.title.replace(/[^A-Za-z]/g, "");
    const pair = [word.slice(0, 2), word.slice(-2), word.slice(0, 1)][v];
    const size = [330, 300, 520][v];
    const y = [262, 250, 330][v];
    return (
      `<rect x="0" y="${[196, 40, 226][v]}" width="400" height="${[18, 10, 30][v]}" fill="${c.pop}"/>` +
      `<text class="cv-type" x="${[-14, 96, 60][v]}" y="${y}" font-size="${size}" fill="${c.fg}">${esc(pair)}</text>` +
      `<circle cx="${[338, 52, 330][v]}" cy="${[58, 240, 70][v]}" r="${[26, 20, 34][v]}" fill="${v === 1 ? c.pop : c.alt}"/>`
    );
  },

  // Orbits around a station, one pass picked out.
  rings(c, v, rnd) {
    const cx = [140, 260, 200][v], cy = [178, 120, 320][v];
    let out = `<path d="M${cx - 62} ${cy}a62 62 0 0 1 124 0z" fill="${c.alt}"/>`;
    for (let i = 0; i < 11; i++) {
      const r = 24 + i * 25;
      const dash = i % 3 === 1 ? ` stroke-dasharray="${3 + i} ${6 + i}"` : "";
      out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c.fg}" stroke-width="${i === 5 ? 3 : 1.4}"${dash}/>`;
    }
    out += `<ellipse cx="${cx}" cy="${cy}" rx="230" ry="74" fill="none" stroke="${c.pop}" stroke-width="2.4" transform="rotate(${-24 - v * 11} ${cx} ${cy})"/>`;
    const a = 0.6 + rnd() * 1.2 + v;
    out += `<circle cx="${n1(cx + Math.cos(a) * 149)}" cy="${n1(cy - Math.sin(a) * 149)}" r="11" fill="${c.pop}"/>`;
    return out;
  },
};

// The drawing for one project. variant 0 is the cover, 1 and 2 are the figures in the case study.
export function art(p, variant = 0) {
  const c = p.art;
  const draw = ART[c.kind] || ART.blocks;
  return `<rect width="400" height="300" fill="${c.bg}"/>` + draw(c, variant % 3, seeded(p.slug + variant), p);
}

// Covers are defined once per page in a hidden sprite and reused with <use>.
export function sprite(projects) {
  return (
    `<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false">` +
    projects
      .map((p) => `<symbol id="cv-${p.slug}" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">${art(p)}</symbol>`)
      .join("") +
    `</svg>`
  );
}

export function cover(p, { label = "", cls = "cover" } = {}) {
  const a11y = label ? `role="img" aria-label="${esc(label)}"` : `aria-hidden="true" focusable="false"`;
  return `<svg class="${cls}" viewBox="0 0 400 300" width="400" height="300" preserveAspectRatio="xMidYMid slice" ${a11y}><use href="#cv-${p.slug}"/></svg>`;
}

function figure(p, fig) {
  return (
    `<figure class="plate">` +
    `<svg class="plate__art" viewBox="0 0 400 300" width="400" height="300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc("Abstract illustration. " + fig.caption)}">${art(p, fig.variant || 1)}</svg>` +
    `<figcaption>${esc(fig.caption)}</figcaption></figure>`
  );
}

/* ---------- shared page parts ---------- */

const ICON_THEME =
  `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 2.75a7.25 7.25 0 0 1 0 14.5z" fill="currentColor"/></svg>`;

export function head(data, { title, description, base = "", path = "", modules = ["main"], noindex = false }) {
  const { site, person } = data;
  const abs = site.url ? site.url.replace(/\/$/, "") + "/" : "";
  const og = (abs || base) + "og.png";
  return `<!doctype html>
<html lang="${esc(site.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#ebedea" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f1124" media="(prefers-color-scheme: dark)">
${noindex ? `<meta name="robots" content="noindex">\n` : ""}${abs && !noindex ? `<link rel="canonical" href="${esc(abs + path)}">\n` : ""}<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(person.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(person.name + ", " + person.role.toLowerCase())}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${base}assets/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}assets/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}assets/site.css">
<script src="${base}assets/boot.js"></script>
${modules.map((m) => `<script type="module" src="${base}assets/${m}.js"></script>`).join("\n")}
</head>`;
}

export function header(data, base = "") {
  const home = base || "./";
  return `<a class="skip" href="#main">Skip to content</a>
<header class="pill" data-pill>
  <a class="pill__name" href="${home}">${esc(data.person.name)}</a>
  <nav class="pill__nav" aria-label="Main">
    <a href="${home}#work">Work</a>
    <a href="${home}#about">About</a>
    <a href="${home}#contact">Contact</a>
  </nav>
  <button class="pill__theme" type="button" data-theme-toggle aria-label="Switch colour theme" hidden>${ICON_THEME}</button>
</header>`;
}

export function footer(data, base = "") {
  const { person, links, site } = data;
  // The wordmark is SVG text stretched to the full width, so any name fits edge to edge.
  const width = Math.round(person.name.length * 36);
  return `<div class="dither" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
<footer class="dock">
  <div class="dock__top">
    <p class="dock__line">${esc(person.currently)}. <a href="mailto:${esc(person.email)}">${esc(person.email)}</a></p>
    <ul class="dock__links">
      ${links.map((l) => `<li><a href="${esc(l.href)}"${/^https?:/.test(l.href) ? ` rel="noopener"` : ""}>${esc(l.label)}</a></li>`).join("\n      ")}
    </ul>
    <p class="dock__note">${esc(site.sampleNote)}</p>
  </div>
  <svg class="dock__mark" viewBox="0 0 ${width} 62" aria-hidden="true" focusable="false"><text x="0" y="70" textLength="${width}" lengthAdjust="spacingAndGlyphs">${esc(person.name)}</text></svg>
</footer>`;
}

/* ---------- home ---------- */

function hero(data, base) {
  const { hero, person, projects } = data;
  const fan = projects.filter((p) => p.featured).slice(0, 3);
  return `<section class="hero">
  <p class="hero__meta"><span>${esc(person.role)}</span><span>${esc(person.location)}</span></p>
  <h1 class="hero__title">${hero.lines.map((l) => `<span class="line"><span class="line__in">${esc(l)}</span></span>`).join(" ")}</h1>
  <div class="hero__foot">
    <p class="hero__intro">${esc(hero.intro)}</p>
    <div class="hero__cta">
      <a class="btn btn--solid" href="#work"><span>${esc(hero.primary)}</span></a>
      <a class="btn" href="#contact"><span>${esc(hero.secondary)}</span></a>
    </div>
    <p class="now"><span class="now__dot" aria-hidden="true"></span>${esc(person.currently)}</p>
  </div>
  <div class="fan" data-fan>
    ${fan.map((p) => `<a class="fan__card" href="${base}work/${p.slug}.html" data-slug="${p.slug}" tabindex="-1" aria-label="${esc(p.title)} case study">${cover(p)}</a>`).join("\n    ")}
  </div>
</section>`;
}

function workList(data, base) {
  const featured = data.projects.filter((p) => p.featured);
  return `<section class="work" id="work">
  <header class="sec-head">
    <h2>Selected work</h2>
    <p>${featured.length} of ${data.projects.length} projects. <a href="#index">See all of them</a></p>
  </header>
  <ul class="worklist" data-worklist>
    ${featured
      .map(
        (p) => `<li><a class="row" href="${base}work/${p.slug}.html" data-slug="${p.slug}">
      <span class="row__cover">${cover(p)}</span>
      <span class="row__title">${esc(p.title)}</span>
      <span class="row__sum">${esc(p.summary)}</span>
      <span class="row__tags">${esc(p.tags.join(", "))}</span>
      <span class="row__year">${p.year}</span>
    </a></li>`
      )
      .join("\n    ")}
  </ul>
  <div class="preview" data-preview aria-hidden="true">
    ${featured.map((p) => cover(p, { cls: "cover preview__item" }).replace("<svg ", `<svg data-slug="${p.slug}" `)).join("\n    ")}
  </div>
</section>`;
}

function marquee(data) {
  const items = data.marquee.map((m) => `<li>${esc(m)}</li>`).join("");
  return `<div class="marquee" data-marquee>
  <div class="marquee__track">
    <ul>${items}</ul>
    <ul aria-hidden="true">${items}</ul>
  </div>
</div>`;
}

function grid(data, base) {
  const tags = [...new Set(data.projects.flatMap((p) => p.tags))];
  const count = (t) => data.projects.filter((p) => p.tags.includes(t)).length;
  return `<section class="index" id="index">
  <header class="sec-head">
    <h2>All work</h2>
    <div class="filters" role="group" aria-label="Filter projects by tag" data-filters>
      <button type="button" class="chip" data-filter="all" aria-pressed="true">All <span>${data.projects.length}</span></button>
      ${tags.map((t) => `<button type="button" class="chip" data-filter="${tagId(t)}" aria-pressed="false">${esc(t)} <span>${count(t)}</span></button>`).join("\n      ")}
    </div>
  </header>
  <ul class="grid" data-grid>
    ${data.projects
      .map(
        (p) => `<li data-tags="${p.tags.map(tagId).join(" ")}"><a class="card" href="${base}work/${p.slug}.html" data-slug="${p.slug}">
      <span class="card__cover">${cover(p)}</span>
      <span class="card__title">${esc(p.title)}</span>
      <span class="card__meta">${esc(p.tags.join(", "))}, ${p.year}</span>
    </a></li>`
      )
      .join("\n    ")}
  </ul>
  <p class="vh" role="status" data-filter-status></p>
</section>`;
}

function about(data) {
  const { about, experience, person } = data;
  return `<section class="about" id="about">
  <div class="about__curtain" aria-hidden="true"></div>
  <h2 class="about__statement" data-lines>${esc(about.statement)}</h2>
  <div class="about__cols">
    <div class="about__bio">
      ${about.bio.map((b) => `<p>${esc(b)}</p>`).join("\n      ")}
    </div>
    <p class="now now--about"><span class="now__dot" aria-hidden="true"></span>${esc(person.currently)}</p>
  </div>
  <div class="about__block">
    <h3>What I do</h3>
    <ul class="caps">
      ${about.capabilities.map((c) => `<li><strong>${esc(c.title)}</strong><span>${esc(c.text)}</span></li>`).join("\n      ")}
    </ul>
  </div>
  <div class="about__block">
    <h3>Experience</h3>
    <ol class="timeline">
      ${experience.map((e) => `<li><span class="timeline__years">${esc(e.years)}</span><strong>${esc(e.role)}</strong><span class="timeline__place">${esc(e.place)}</span></li>`).join("\n      ")}
    </ol>
  </div>
</section>`;
}

function contact(data) {
  const { contact, person } = data;
  return `<section class="contact" id="contact">
  <div class="contact__lead">
    <h2 data-lines>${esc(contact.heading)}</h2>
    <p>${esc(contact.intro)}</p>
    <p class="contact__direct">Or write to <a href="mailto:${esc(person.email)}">${esc(person.email)}</a></p>
  </div>
  <div class="contact__panel">
    <form class="form" data-contact data-to="${esc(person.email)}" action="mailto:${esc(person.email)}" method="post" enctype="text/plain">
      <div class="field">
        <label for="c-name">Your name</label>
        <input id="c-name" name="name" type="text" autocomplete="name" required maxlength="80" aria-describedby="c-name-err">
        <p class="field__err" id="c-name-err" data-err="name" hidden></p>
      </div>
      <div class="field">
        <label for="c-email">Email address</label>
        <input id="c-email" name="email" type="email" autocomplete="email" required maxlength="120" inputmode="email" aria-describedby="c-email-err">
        <p class="field__err" id="c-email-err" data-err="email" hidden></p>
      </div>
      <fieldset class="field field--wide">
        <legend>What is it about?</legend>
        <div class="choices">
          ${contact.topics.map((t, i) => `<label class="choice"><input type="radio" name="topic" value="${esc(t)}"${i === 0 ? " checked" : ""}><span>${esc(t)}</span></label>`).join("\n          ")}
        </div>
      </fieldset>
      <div class="field field--wide">
        <label for="c-message">The difficult screen, in a few sentences</label>
        <textarea id="c-message" name="message" rows="5" required maxlength="2000" aria-describedby="c-message-err"></textarea>
        <p class="field__err" id="c-message-err" data-err="message" hidden></p>
      </div>
      <div class="form__foot field--wide">
        <button class="btn btn--solid" type="submit"><span>Send message</span></button>
        <p class="form__hint" data-form-hint>Without JavaScript this opens your email app.</p>
      </div>
    </form>
    <div class="sent" data-sent hidden tabindex="-1">
      <h3 data-sent-title>Message ready</h3>
      <p data-sent-text></p>
      <pre class="sent__payload" data-sent-payload tabindex="0" aria-label="Message payload"></pre>
      <div class="sent__actions">
        <a class="btn btn--solid" data-sent-mail href="mailto:${esc(person.email)}"><span>Send it by email</span></a>
        <button class="btn" type="button" data-sent-again><span>Write another</span></button>
      </div>
    </div>
  </div>
</section>`;
}

export function homePage(data) {
  const { person, site } = data;
  return `${head(data, { title: `${person.name}, ${person.role.toLowerCase()}`, description: site.description, path: "" })}
<body class="home">
${sprite(data.projects)}
${header(data)}
<main id="main">
${hero(data, "")}
${workList(data, "")}
${marquee(data)}
${grid(data, "")}
${about(data)}
${contact(data)}
</main>
${footer(data)}
</body>
</html>
`;
}

/* ---------- case study ---------- */

const nextOf = (data, p) => data.projects[(data.projects.indexOf(p) + 1) % data.projects.length];

// Inner HTML of <main> for one project. base is "" for project.html and "../" for work/<slug>.html.
export function projectMain(data, p, base = "") {
  const next = nextOf(data, p);
  const home = base || "./";
  return `<article class="case">
  <header class="case__head">
    <p class="case__back"><a href="${home}#index">All work</a></p>
    <h1 class="case__title"><span class="line"><span class="line__in">${esc(p.title)}</span></span></h1>
    <p class="case__sum">${esc(p.summary)}</p>
  </header>
  <div class="case__cover">${cover(p, { label: `Abstract cover illustration for ${p.title}` })}</div>
  <dl class="facts">
    <div><dt>Role</dt><dd>${esc(p.role)}</dd></div>
    <div><dt>Year</dt><dd>${p.year}</dd></div>
    <div><dt>Client</dt><dd>${esc(p.client)}</dd></div>
    <div><dt>Built as</dt><dd>${esc(p.stack.join(", "))}</dd></div>
  </dl>
  <section class="case__sec">
    <h2>Problem</h2>
    <div class="prose">${p.problem.map((t) => `<p>${esc(t)}</p>`).join("")}</div>
  </section>
  <section class="case__sec case__sec--rail">
    <h2>Approach</h2>
    <div class="rail" data-rail>
      <ol class="rail__nav">
        ${p.approach.map((s, i) => `<li><a href="#step-${i + 1}">${esc(s.title)}</a></li>`).join("\n        ")}
      </ol>
      <div class="rail__steps">
        ${p.approach
          .map(
            (s, i) => `<section class="step" id="step-${i + 1}">
          <h3><span class="step__n" aria-hidden="true">${i + 1}</span>${esc(s.title)}</h3>
          <p>${esc(s.body)}</p>
          ${s.figure ? figure(p, s.figure) : ""}
        </section>`
          )
          .join("\n        ")}
      </div>
    </div>
  </section>
  <section class="case__sec">
    <h2>Outcome</h2>
    <div class="prose">${p.outcome.map((t) => `<p>${esc(t)}</p>`).join("")}</div>
  </section>
  <ul class="results">
    ${p.results.map((r) => `<li><span class="flap" data-flap>${esc(r.value)}</span><span class="results__label">${esc(r.label)}</span></li>`).join("\n    ")}
  </ul>
</article>
<a class="next" href="${base}work/${next.slug}.html" data-slug="${next.slug}">
  <span class="next__label">Next project</span>
  <span class="next__title">${esc(next.title)}</span>
  <span class="next__cover">${cover(next)}</span>
</a>`;
}

export function projectPage(data, p) {
  const base = "../";
  return `${head(data, { title: `${p.title}: ${data.person.name}`, description: p.summary, base, path: `work/${p.slug}.html` })}
<body class="inner">
${sprite([p, nextOf(data, p)])}
${header(data, base)}
<main id="main">
${projectMain(data, p, base)}
</main>
${footer(data, base)}
</body>
</html>
`;
}

// project.html: an empty shell that assets/project.js fills from ?slug=. Without JavaScript it lists the static pages.
export function projectShell(data) {
  return `${head(data, { title: `Project: ${data.person.name}`, description: "A case study.", modules: ["project"], noindex: true })}
<body class="inner">
${sprite(data.projects)}
${header(data)}
<main id="main" data-project-root>
${missing(data, "", "Choose a project", "This page shows a case study when its address ends in ?slug= and a project name.")}
</main>
${footer(data)}
</body>
</html>
`;
}

export function missing(data, base, title, text) {
  return `<section class="lost">
  <h1 class="lost__title">${esc(title)}</h1>
  <p class="lost__text">${esc(text)}</p>
  <ul class="lost__list">
    ${data.projects.map((p) => `<li><a href="${base}work/${p.slug}.html">${esc(p.title)}<span>${p.year}</span></a></li>`).join("\n    ")}
  </ul>
  <p><a class="btn btn--solid" href="${base || "./"}"><span>Go to the home page</span></a></p>
</section>`;
}

export function notFoundPage(data) {
  const base = data.site.root ? data.site.root.replace(/\/?$/, "/") : "";
  return `${head(data, { title: `Page not found: ${data.person.name}`, description: "This page does not exist.", base, noindex: true })}
<body class="inner">
${header(data, base)}
<main id="main">
${missing(data, base, "Nothing at this address.", "The page may have moved, or the link was mistyped. These are all still here:")}
</main>
${footer(data, base)}
</body>
</html>
`;
}
