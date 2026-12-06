# AGENTS.md

Static portfolio with case studies. Every page is generated from `content.js` by `node scripts/build.mjs`; never edit the generated HTML (`index.html`, `project.html`, `404.html`, `work/*.html`) by hand. Markup lives in `assets/render.js`, the look in `assets/site.css`, behaviour in `assets/main.js`. No dependencies. All personal details are fictional placeholders.

<!-- logicpacks:start -->
## LogicPacks: how to run and change this repo
Run on mocks (no keys, no account): `./dev.sh`. There are no paid APIs and no keys in this template.
Or: `uvx logicpacks@latest add github.com/Tech-Realm/starter-portfolio --clone`, then `./lp-mock.sh &` and `./lp-run.sh ./dev.sh`.
- Pack: `.logicpacks/pack.yaml`. Rules: `.logicpacks/rules.yaml`.
- Keys (names only): none.
- Keys rule: never paste or print key values, never commit `.env`. Add a real key with `logicpacks key add NAME`.
- Super Skill `make-it-look-great`: `.logicpacks/skills/make-it-look-great/SKILL.md` (read it before any UI change).
- Before you finish: run `node scripts/build.mjs`, then `npm test` (the `site` check in `.logicpacks/rules.yaml`) must pass; serve it with `./dev.sh` and check 390 px and 1440 px wide.
<!-- logicpacks:end -->
