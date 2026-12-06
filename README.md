# starter-portfolio

[![Edit this app](https://logicpacks.io/badge/edit.svg)](https://logicpacks.io/Tech-Realm/starter-portfolio/edit)

A portfolio site for a designer or developer: a staged hero, a hoverable list of selected work, a filterable grid, an about panel, a working contact form and a full case-study page per project. Static HTML, CSS and vanilla JavaScript. No framework, no dependencies, no keys.

Every page is generated from one file, `content.js`. The person in it (Tove Marlo), her clients and her numbers are invented sample content.

Live demo: https://portfolio.demo.logicpacks.io/

![starter-portfolio on a desktop](docs/screenshot.png)

<img src="docs/screenshot-mobile.png" alt="starter-portfolio on a phone" width="300">

Open as a pack: https://logicpacks.io/Tech-Realm/starter-portfolio

## Run it (one command, no keys)

```bash
./dev.sh
```

Then open http://127.0.0.1:5330. It rebuilds the pages from `content.js` (when Node is installed) and serves the folder with `python3 -m http.server`. Set `PORT` to change the port.

## Make it yours

1. Open `content.js` and replace the person, links, hero lines, about text and experience with your own.
2. Edit the `projects` list. Each entry holds everything its case study shows: summary, role, year, problem, approach steps, outcome and result numbers.
3. Run `node scripts/build.mjs`. It rewrites `index.html`, `project.html`, `404.html`, `work/<slug>.html`, `robots.txt` and `_headers`.
4. Run `npm test` to confirm links, headings and the build are in order.
5. Replace `og.png` (1200 x 630, the image shown when the link is shared) and `favicon.svg`, then deploy the folder.

Never edit the generated HTML by hand: the next build overwrites it. Change `content.js` for words and data, `assets/render.js` for markup, `assets/site.css` for the look.

A project can be previewed before you build, at `project.html?slug=<slug>`. That page renders the case study in the browser from the same data and template. The built `work/<slug>.html` pages need no JavaScript and are the ones search engines index.

Project covers and case-study figures are drawn as SVG by `art()` in `assets/render.js`. Each project picks a drawing and four colours in its `art` field (`wave`, `blocks`, `bars`, `dots`, `type` or `rings`). To use your own images instead, change `cover()` and `figure()` in that file to output `<img>` tags with `alt`, `width` and `height`.

When you know your address, set `site.url` in `content.js` and rebuild: pages get canonical links, the social image gets an absolute address and `sitemap.xml` is written.

## The contact form

The form works with no backend. It validates the fields, then shows the exact JSON it would post and offers a link that sends the same message from the visitor's email app. Nothing leaves the browser.

To send messages for real, set the one constant at the top of `assets/contact.js` to the address of your form handler. The form then posts the JSON there and shows sent and failed states. If the handler is on another domain, add its origin to `connect-src` in the policy at the top of `assets/render.js` and rebuild. Without JavaScript the form falls back to a plain `mailto:` action.

## Test

```bash
npm test
```

One dependency-free Node script (`scripts/test.mjs`, about a second, no network). It checks that the generated pages match `content.js`, that every local link, anchor and asset resolves, that nothing loads from another origin, that each page carries the Content-Security-Policy and has no inline scripts, styles or event handlers, that images have alt text and sizes and drawings are labelled, that headings are in order, that first load stays under 300 KB, and it runs logic tests on the contact form's validation, payload and send functions.

## Deploy

Upload the folder to any static host. Nothing needs to run on the server.

- Cloudflare Pages, Netlify, GitHub Pages: publish the repository root, with no build command (the built pages are committed). `_headers` sets the security headers on Cloudflare Pages and Netlify.
- Docker: `docker build -t portfolio . && docker run -p 8080:8080 portfolio` serves it on `$PORT` (default 8080).

All links are relative, so the site also works from a sub-path such as `/portfolio/`. The one exception is `404.html`, which a host can show at any depth: set `site.root` in `content.js` (for example `/`) and rebuild so its links are absolute.

## What is mocked

- The person, clients, projects, results and experience are fictional sample content, marked as such in the footer.
- The contact form runs in demo mode until you set the endpoint: it shows the payload instead of sending it.
- Project images are generated drawings, not screenshots of real products.

No keys are needed and no paid service is called. If you add a form service that needs a key, keep the key on the server side of that service, never in these static files, and list its name in `.env.example`.

## Start from this template

```bash
uvx logicpacks@latest remix github.com/Tech-Realm/starter-portfolio
```

`remix` is in logicpacks 1.0.22 and later. With an older logicpacks, do it by hand:

```bash
gh repo fork Tech-Realm/starter-portfolio --clone=false
gh repo clone <you>/starter-portfolio && cd starter-portfolio
uvx logicpacks@latest add github.com/Tech-Realm/starter-portfolio --clone   # pack + local mocks in your clone
# add the credit line below to README.md, commit, push
```

Credit line for your copy:

```markdown
[![Edit this app](https://logicpacks.io/badge/edit.svg)](https://logicpacks.io/<you>/starter-portfolio/edit)

Remixed from [Tech-Realm/starter-portfolio](https://github.com/Tech-Realm/starter-portfolio) ([original on LogicPacks](https://logicpacks.io/Tech-Realm/starter-portfolio)). Make your own flavour: https://logicpacks.io/<you>/starter-portfolio/edit
```

## What is inside

```
content.js            the one data file: person, links, projects, about, experience
scripts/build.mjs     writes every page from content.js
scripts/test.mjs      npm test
assets/render.js      templates and the generated cover drawings (used by the build and by project.html)
assets/site.css       tokens, type, layout, motion, light and dark themes
assets/main.js        header, theme, list preview, filter, split-flap numbers, form, page transitions
assets/contact.js     form validation, payload, mailto fallback, and the endpoint constant
assets/project.js     renders project.html?slug=... in the browser
assets/boot.js        applies the saved theme before first paint
assets/fonts/         Bricolage Grotesque and Newsreader (woff2, OFL)
index.html, project.html, 404.html, work/*.html, robots.txt, _headers    generated
.logicpacks/          repo pack: pack.yaml, rules.yaml, Super Skill make-it-look-great
```

## Motion

Written for this template in plain CSS and about 300 lines of JavaScript: a staged opening scene, line-by-line masked headings, a card fan, a list with a preview that follows the pointer, a marquee, a curtain that lifts off the about panel as you scroll, a sticky step rail and split-flap result numbers in the case studies, buttons that fill from below, a pill header that hides on the way down, dither bands into a footer with a cut wordmark, and page transitions between the home page and case studies.

Only transforms and opacity are animated. Everything is gated on visibility, switched off under `prefers-reduced-motion`, and the content is fully readable with JavaScript disabled.

## Make it look great

The repo carries a Super Skill for agents: `.logicpacks/skills/make-it-look-great/SKILL.md`. Ask your agent to restyle or extend the site and point it there. It holds the design rules (colour, type, composition, motion, mobile, speed) and a checklist.

## License

MIT. Fonts (Bricolage Grotesque, Newsreader) are under the SIL Open Font License 1.1, see `assets/fonts/LICENSE.txt`.

## Deploy in one command

`./deploy.sh` publishes the site to Cloudflare Pages in your own account (it copies only the served files into `dist/`). Any static host works too.
