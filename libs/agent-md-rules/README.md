# @r_masseater/agent-md-rules

Checks with [y8](https://www.npmjs.com/package/@r_masseater/y8) that the agent skills (`SKILL.md`) and agent instructions (`AGENTS.md`, `CLAUDE.md`) of a repository follow the agent-md dialect, so that relations between skills and their sources stay machine-readable and links keep working.

It requires Node.js 26 or later.

```ts
import { agentMdRules } from "@r_masseater/agent-md-rules/y8";
import { defineConfig } from "@r_masseater/vpa";
import { y8 } from "@r_masseater/y8";
import { recommended } from "@r_masseater/y8-rules";

export default defineConfig({
  y8: { extends: [recommended(), agentMdRules()] },
  run: { tasks: { y8: y8().task } },
});
```

## Core Concepts

- **Dialect**: rules that `SKILL.md`, `AGENTS.md` and `CLAUDE.md` follow so that their relations can be read by a machine.
- **Skill reference**: `<skill:package#skill>`, the only way one skill names another.
- **Archived link**: an outside link that points at a fixed commit, or at a web page whose `web.archive.org` copy is listed.
- **`archived-links.json`**: the list at the repository root that maps the URL of each linked web page to its copy.

## The dialect

- The frontmatter holds only `name` and `description`, plus the Claude Code fields `disable-model-invocation`, `argument-hint` and `allowed-tools` when a skill needs them. `name` equals the directory name.
- A skill points to another skill only as `<skill:package#skill>`, where `package` is the name of the Claude Code plugin or npm package that holds the skill. The skill must exist in the repository or under `node_modules/<package>/skills/`.
- Skills that must be read first and the sources whose content was taken in each go under one fixed level-2 heading.
- Relative links point to files that exist. A link to a file on GitHub is pinned to a full commit SHA, and a link to any other web page is the page's own URL, with its `web.archive.org` copy listed in `archived-links.json`.
- The skill references and the links follow these rules in every Markdown file of a skill, the files it bundles as well as `SKILL.md`, and those files name other skills only through `<skill:package#skill>`.
- The documents under `usecases/` and `references/` of a skill use the same fixed headings. A use case starts with frontmatter that holds `description` and, for search words, `metadata.keywords`; so does a reference, except in a published package, where a reference has no frontmatter because TanStack Intent requires plain Markdown. Each use case and reference is linked from `SKILL.md` or from a document that `SKILL.md` reaches through relative links.

The examples in `fixtures/` are the specification: each directory is a small repository, and its `expected.json` lists every problem the preset reports for it.

## Commands

```text
agent-md-rules archive [<directory>]
agent-md-rules intent <directory>
```

`<directory>` is the repository and defaults to the current directory.

`agent-md-rules archive` fixes `agent-md/unarchived-url` and `agent-md/archived-url`: it rewrites each link that points at a copy to the page's own URL and lists the copy, finds a snapshot on the Wayback Machine of each linked page that is not listed, asks the Wayback Machine to save the pages that have none, and removes the pages that no document links. It never sends a page of `claude.ai` that only its account opens. Only the destinations of links change: a URL in code or plain text stays. A document that is deleted meanwhile or is not UTF-8 is left alone. The command prints each page it looked up with its snapshot and fails when a page could not be saved. Run it where `web.archive.org` is reachable. Where it is not, dispatch the `archive-links` workflow of masseater/agent-plugins with the repository and branch: it saves the pages from GitHub Actions, and `agent-md-rules archive` then finds the snapshots through `archive.org` alone.

`agent-md-rules intent` rewrites every `skills/**/SKILL.md` of a packed package with the frontmatter that [TanStack Intent](https://tanstack.com/intent/latest/docs/overview) reads: `metadata.type`, `metadata.library` and `metadata.library_version` from `package.json`, `requires` from the prerequisites section, and `sources` from relative links to files of the package. Fields outside the Agent Skills specification move under `metadata` as text. A second run changes nothing, and a `SKILL.md` without valid frontmatter makes the command fail with the name of the file. Run it on the unpacked tarball, never on the repository; msch does this when it packs a package.

## Agent skills

The package ships agent skills in `skills/`. Add `permissions: { "@r_masseater/agent-md-rules": { skills: true } }` to `pnpm-workspace.yaml` and `vp install` links them into the skill directories of your agents.
