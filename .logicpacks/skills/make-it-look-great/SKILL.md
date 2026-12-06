---
name: make-it-look-great
description: Restyle or extend the starter-portfolio site (home page, case studies, contact form) in its own look: cool paper, condensed Bricolage Grotesque headlines, Newsreader prose, one ultramarine accent, generated SVG covers, restrained motion. Use before changing content.js, assets/render.js or assets/site.css, e.g. when adding your own projects or a new section.
---
# Make it look great (starter-portfolio)

Use this when you restyle, extend or add a page to this site. The rules below keep every page in one visual language
(light, editorial, very large condensed type, one blue accent) and keep it fast on a phone.

## How the site is put together

- `content.js` is the only place words and data live. `node scripts/build.mjs` writes every HTML file from it.
  Never edit `index.html`, `project.html`, `404.html` or `work/*.html` by hand.
- `assets/render.js`: the templates (`homePage`, `projectMain`, `head`, `header`, `footer`) and the cover drawings (`art`).
- `assets/site.css`: tokens first, then one block per section, then a single motion block at the end.
- `assets/main.js`: one small `init…` function per behaviour. `assets/contact.js`: form logic with no DOM, so it can be tested.

Run it and look before you change anything: `./dev.sh`, then http://127.0.0.1:5330 at 390 px and 1440 px, in light and dark.

## Colour (use the tokens, never new hex values in the CSS)

| token | light | dark | use |
|---|---|---|---|
| `--paper` | `#ebedea` | `#0f1124` | page background: a cool grey-green paper, deep ink-navy at night |
| `--raised` | `#f6f7f4` | `#181b36` | the header pill and the form panel |
| `--ink` | `#11131a` | `#e7e9e4` | text, outlines, pressed chips |
| `--muted` | `#555a63` | `#a4a9bf` | secondary text |
| `--line` | `#c6cac7` | `#2c3054` | 1 px rules and borders |
| `--accent` | `#2733d9` | `#969fff` | the ONE accent: primary button, the marquee band, focus rings, link hover |
| `--dock` / `--on-dock` | ink / paper | `#181b36` / ink | the about panel and the footer |

- One accent. The marquee band is the only large area of it; everywhere else it is a button, a dot or a focus ring.
- No gradients, no shadows, no glass. Depth comes from `--raised` on `--paper` and from the ink panels.
- Colour beyond the tokens lives only inside project covers: each project sets four colours in its `art` field in `content.js`.
- Both themes are defined twice in the CSS (system preference and the `data-theme` attribute). Change both blocks together.

## Type

- Headlines and interface: **Bricolage Grotesque**, a variable font with width and weight axes. Display sizes are set
  condensed and heavy: `font-stretch: 75%`, weight 650 to 700, line-height 0.86 to 0.95, letter-spacing -0.03em to -0.04em.
  Interface text is the same family at normal width, weight 400 to 550, 15 to 16 px.
- Prose (intro, summaries, bio, case-study text): **Newsreader**, 400, 18 to 23 px, line-height 1.45 to 1.5, at most 40rem wide.
- Scale: hero `min(16vw, 11.5rem)` on phones and `min(10.9vw, 19.5vh, 13rem)` from 900 px; case title up to 15rem;
  section headings `clamp(2.2rem, 5vw, 4rem)`. Big type is the design. Do not shrink it to fit more in.
- Sentence case everywhere. No all-caps labels, no letter-spaced eyebrows, no monospace except the JSON payload in the form.
- Two font files, self-hosted in `assets/fonts/` and preloaded. Never add a font link or a third family.

## Composition

- Full-width pages with one side padding, `--pad`. Text hangs from the left edge. On wide screens secondary columns
  start at 25% (about text, case-study sections), which leaves a deliberate empty margin.
- The headline carries each view; the generated covers are the only imagery. No stock photos, no icon sets, no logos.
- Covers and figures are drawn by `art()` from six kinds (`wave`, `blocks`, `bars`, `dots`, `type`, `rings`).
  A new kind is one function that returns SVG shapes for a 400 by 300 box using only the project's four colours.
- Corner radius follows size: 6 to 10 px on covers, 16 px on the form panel, full pills for buttons, chips and the header.
- Structure carries meaning: numbers appear only on the approach steps (a real sequence) and rules only between list rows.

## Motion (the patterns, and the rules they follow)

All of it is in the last block of `assets/site.css` plus small functions in `assets/main.js`.

- Opening scene (CSS only, so it plays without JavaScript): the pill drops in, headline lines rise out of masks 90 ms apart,
  the intro settles, three covers are dealt into a fan. Finished within about 1.5 s.
- Headings with `data-lines` are split into lines when the fonts are ready and rise once when they scroll in (`initLines`).
- Selected work: on pointer devices from 900 px, a list whose single preview follows the cursor with easing (`initPreview`);
  on phones and touch the same markup is a card per project. Keep both working when you change a row.
- Marquee band (paused while off screen), curtain over the about panel (scroll-driven, only where `animation-timeline` exists),
  sticky step rail and split-flap result numbers in case studies (`initFlaps`), buttons whose fill slides up, a pill header that
  hides on scroll down, dither bands into the footer, and cross-page view transitions where the clicked cover grows into the case cover.
- Rules: animate only `transform` and `opacity`; ease with `var(--ease)`; trigger from IntersectionObserver or a user action;
  nothing loops except the marquee; every effect has a still state under `prefers-reduced-motion: reduce`; the page must read
  completely with JavaScript off. Do not add scroll hijacking, parallax or an animation library.

## Mobile first (390 px)

- Design the phone layout first. No horizontal scroll (`document.documentElement.scrollWidth <= 390`).
- Tap targets at least 44 px. Inputs are 17 px so iOS does not zoom.
- Hero headline lines come from `hero.lines` in `content.js`: keep each under about 16 characters so no line overflows.
- The grid is two columns on phones and three from 900 px; the work list is one card per row, then two from 700 px.

## Speed

- The largest paint is hero text. Measured on a phone profile with 4x CPU throttle: LCP about 1.0 s, CLS 0, about 213 KB first load.
- Keep it that way: no images above the fold, covers stay inline SVG (reused through one sprite per page), fonts preloaded,
  one stylesheet, one tiny blocking script (`boot.js`, theme only), everything else a deferred module.
- If you replace covers with photos: WebP or AVIF, `width` and `height` set, `loading="lazy"` below the fold, under 80 KB each.
- The Content-Security-Policy allows nothing inline: no `style` attributes, no inline scripts or handlers. `npm test` enforces it.

## Checklist before you finish

- [ ] Words and data changed in `content.js`, markup in `assets/render.js`, then `node scripts/build.mjs`.
- [ ] Only the tokens are used in the CSS; one accent per view; both theme blocks updated together.
- [ ] Display type is condensed Bricolage in sentence case; prose is Newsreader; no new fonts.
- [ ] New motion uses only transform and opacity, runs once, and is off under reduced motion.
- [ ] 390 px: no horizontal scroll, tap targets 44 px or more; 1440 px: the 25% column rhythm holds.
- [ ] Light and dark both checked. Focus rings visible on paper and on the ink panels.
- [ ] Sample names and numbers replaced, or still clearly marked as sample content in the footer note.
- [ ] `npm test` passes. No key values anywhere.

## Verify

```bash
node scripts/build.mjs
npm test
./dev.sh &
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5330/
```
