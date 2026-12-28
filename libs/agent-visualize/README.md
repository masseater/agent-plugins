# @r_masseater/agent-visualize

Turns short files that an AI agent writes into pages people read. The agent writes the content, and the package decides the layout, the colors and the navigation in light and dark.

It requires Node.js 26 or later.

```sh
vp add @r_masseater/agent-visualize
```

| Command                                           | Input                            | Output                                                    |
| ------------------------------------------------- | -------------------------------- | --------------------------------------------------------- |
| `agent-visualize pages <outline> <out>`           | Markdown pages and an outline    | A documentation site                                      |
| `agent-visualize skills <package>... --out <out>` | npm packages that ship `skills/` | A documentation site of their agent skills                |
| `agent-visualize slides <outline> <out>`          | HTML slides and an outline       | One HTML file, the speaker notes and, with `--pdf`, a PDF |
| `agent-visualize preview <outline> <png>`         | HTML slides and an outline       | Every slide as tiles in one PNG                           |
| `agent-visualize figure <file>`                   | One figure                       | An infographic as SVG or PDF, light and dark              |
| `agent-visualize cards <file> <out>`              | A deck of cards                  | One HTML file where a person judges cards by swiping      |
| `agent-visualize guide <site\|figure\|cards>`     |                                  | How to write that input                                   |

## Core Concepts

- **Draft**: an outline, a figure or a deck of cards, written as a TypeScript file with one import and one `export default`. It holds only literals, arrays and objects. It is read and never run, and each mistake is reported with its line and column.
- **Outline**: the draft that names a document and lists its pages in order. The text of each page stays in its own file.
- **Skill as source**: a site of skills is built from the `SKILL.md` files that a package ships, so there is no second copy of the text.

## Build a site

```ts
import { outline } from "@r_masseater/agent-visualize/site";

export default outline({
  title: "Handbook",
  groups: [
    {
      title: "Start",
      pages: [
        { title: "Overview", file: "overview.md" },
        { title: "Steps", file: "steps.md" },
      ],
    },
  ],
});
```

```sh
agent-visualize pages outline.ts dist
```

Pages are GitHub Flavored Markdown with `> [!NOTE]` callouts. Show a figure as an SVG image, because a `mermaid` code block fails the build. The build fails when a page is missing, when a link points at a page or a heading that is not there, or when a code block names no language that can be colored.

## Build a site of agent skills

```sh
agent-visualize skills 'node_modules/@scope/*' --out book
```

It writes one page per skill and per Markdown file inside a skill, at `/@scope/name/<skill>/`, with the unchanged `SKILL.md` at `/@scope/name/<skill>.md`. The navigation groups the skills by `type`, and `requires` and `sources` become links. A link to a file that is not a page points at that file on GitHub.

`--out` belongs to the command: every build empties it, and a directory that holds other files is refused. `--no-landing` leaves out the `index.html` at the root, for a site that is copied into another site.

## Build a slide deck

```sh
agent-visualize slides outline.ts dist --pdf
agent-visualize preview outline.ts preview.png
```

Each slide is one `<section>` of 1920×1080 pixels. An `<aside class="notes">` inside it holds the speaker notes, and a `deck.css` next to the outline styles the slides. `--pdf` and `preview` need [Playwright](https://playwright.dev) with its Chromium, an optional peer dependency.

## Draw a figure

```ts
import { flow } from "@r_masseater/agent-visualize/figure";

export default flow({
  hero: { big: "about $13", caption: "per day" },
  nodes: [
    { kind: "outside", icon: "forum", body: "Discord", note: "1M messages" },
    { kind: "system", icon: "smart_toy", body: "Gateway" },
    { kind: "data", icon: "database", body: "Durable Object", note: "14.8 rows each" },
  ],
});
```

```sh
agent-visualize figure figure.ts
```

It writes `figure.light.svg` and `figure.dark.svg` next to the source, or PDF files with `--format pdf`. The parts are `flow`, `cycle`, `tree`, `timeline`, `nested`, `fork`, `sysmap`, `bars`, `isotype`, `quadrant`, `annotated`, `trend`, `stacked`, `funnel` and `sankey`. The last four wrap [primaviz](https://typst.app/universe/package/primaviz), which Typst downloads on the first render.

A figure with Japanese text needs a Japanese font installed, and Noto Sans CJK JP is the first choice.

## Make cards to judge

```ts
import { card, deck } from "@r_masseater/agent-visualize/cards";

export default deck({
  title: "Which ideas to keep",
  cards: [card({ id: "search", title: "Search in every site" })],
});
```

```sh
agent-visualize cards ideas.ts ideas.html
```

## Agent skills

The package ships agent skills in `skills/`. Add `permissions: { "@r_masseater/agent-visualize": { skills: true } }` to `pnpm-workspace.yaml` and `vp install` links them into the skill directories of your agents.

## License

[MIT](LICENSE)
