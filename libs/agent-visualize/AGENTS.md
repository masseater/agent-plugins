# @r_masseater/agent-visualize

This workspace turns what an agent writes into pages that people read: sites, slide decks, infographics and cards. What an agent writes as TypeScript is a language of `@r_masseater/schema-dsl`, so it is checked and never run.

- `src/document/` holds the HTML helpers, colors and labels, `src/markdown/` renders Markdown, and `src/page/` is the layout of a page with its search. `src/site/` (Markdown pages, Japanese labels) and `src/skill-site/` (skills of npm packages, English labels) build on them, so change the look there.
- The package is a command and three vocabularies. A draft imports `src/site.ts`, `src/figure.ts` or `src/cards.ts`, so they load nothing but their vocabulary. Do not export functions that render.
- The search index is a script, not JSON, because a page opened as a file cannot fetch.
- The skills of a package are the only source of its site. Do not depend on the scanner of TanStack Intent, which needs a keyword and an installed layout.
- `src/slides/browser.ts` loads Playwright with `require`, because a global install is found through `NODE_PATH`, which `import()` ignores.
- `typ/theme.typ` is the one place that holds the colors of figures; [`palette.md`](../../plugins/cogload/skills/infographic/references/palette.md) links to it. Keep `typ/shapes.typ` in step with the kinds and shapes of that file.
- Parts of a figure size themselves from their content. Do not take coordinates or sizes from the author of a figure.
- Typst's `top`, `bottom`, `left`, `right`, `center` and `horizon` are alignments. Do not name a variable after them.
- Do not vendor Typst packages: CeTZ is LGPL-3.0. Draw with Typst's own `curve`, `place` and `measure`.
- Icons come from `@material-symbols/svg-400` and are mounted only when a figure names them in an `icon` field.
