---
name: write-agent-skills
description: Use when writing, fixing or reviewing agent skills (a SKILL.md and the references or use cases it bundles) in a repository whose y8 config extends the agentMdRules() preset of @r_masseater/agent-md-rules, or when y8 reports agent-md/* or skill-md/* findings on a skill. Covers the frontmatter fields the dialect allows, pointing from one skill to another, the fixed 前提 and 出典 headings, GitHub links pinned to a commit, web pages whose archived copies agent-md-rules archive lists, bundled documents, and the TanStack Intent frontmatter that agent-md-rules intent writes when a package is packed. Not for AGENTS.md or CLAUDE.md.
---

# write-agent-skills

A skill follows the agent-md dialect when y8, configured with the `agentMdRules()` preset, reports no error for any Markdown file under `skills/<name>/`.
Write the skill in that shape from the start, run y8, and fix each finding at its cause.

## Setup

Install y8, the preset and their peers, then extend the preset next to `recommended()`, which checks that relative links point to existing files:

```sh
vp add -D @r_masseater/y8 @r_masseater/y8-rules @r_masseater/agent-md-rules @r_masseater/vpa @r_masseater/vpa-lintframe effect @effect/platform-node-shared
```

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

Run `vp run y8` at the repository root.
It lints the Markdown files that git lists, tracked or not, unless they are ignored, so a new skill is checked before it is committed.
The task is done when it prints no error.

The dialect rules only check a skill that belongs to a package: they read the `name` of the nearest `package.json`.
A `skills/` directory without a named `package.json` above it gets no `agent-md/*` finding at all, which looks like a pass.

## Core Patterns

### Write the frontmatter and the title

```markdown
---
name: configure-widgets
description: Use when a Vite app must register widgets with @acme/widgets, including widgets that load lazily.
---

# configure-widgets
```

The frontmatter holds `name` and `description` and nothing else, apart from the Claude Code fields `disable-model-invocation` (a boolean), `argument-hint` (a string) and `allowed-tools` (a string or a list).
`name` uses lowercase letters, digits and single hyphens, at most 64 characters, and equals the directory name.
`description` is not empty, at most 1024 characters, and written in the third person: the words I, me, my, we, us, our, you, your, 私, 僕, あなた and 我々 fail `skill-md/description-person`, which prints the word it found. A term that only contains one, such as `I/O`, `my-app` or 私有, passes.
The first heading is the level 1 title, spelled exactly as `name`.

### Point to another skill

Write every pointer to a skill as an autolink `<skill:package#skill>`, where `package` is the npm package or Claude Code plugin that holds it:

```markdown
Read <skill:@acme/widgets#install-widgets> before registering a widget.
```

The target must be `skills/<skill>/SKILL.md` in a package of this repository whose `package.json` has that `name`, or `node_modules/<package>/skills/<skill>/SKILL.md` under the repository root.
`<skill:install-widgets>` and `<skill:@acme/widgets/install-widgets>` fail `agent-md/reference-form`; a name that resolves nowhere fails `agent-md/reference-target`.
The rule holds in every Markdown file of the skill, and prose that names another skill of the repository, or an inline code span that is exactly its name, fails `skill-md/no-skill-names`.
A hyphenated name is matched anywhere in the prose; a one-word name only when "skill" follows it.

### Name the skills to read first and the sources

```markdown
## 前提

- <skill:@acme/widgets#install-widgets>
- [the registry](../../src/registry.ts)

## 出典

- [the upstream guide](https://github.com/acme/upstream/blob/0123456789abcdef0123456789abcdef01234567/docs/guide.md)
```

`## 前提` holds the skills to read first and lists at least one `<skill:...>`; a `## 前提` with only prose or only file links fails `agent-md/empty-prerequisites`.
A skill with no prerequisite skill leaves `## 前提` out and lists its sources under `## 出典`.
Both headings are level 2 and spelled exactly so: `## 前提条件`, `## Prerequisites`, `### 前提` and `## 出典リスト` fail `agent-md/heading-form`.
The rule matches words, so any heading below the title that contains 前提, 出典 or "prerequisite" in any case fails it too, such as `### Install the prerequisites`; reword such a heading.

### Link files and web pages so the links keep working

- A link to a file is relative to the Markdown file; `/skills/...` fails `agent-md/absolute-path`, and a missing target fails `docs/link-target-exists`.
- A link to a file on GitHub (`blob`, `tree`, `raw`, `raw.githubusercontent.com`, a gist) carries a full 40-character commit SHA; `main` or a tag fails `agent-md/unpinned-url`. Issue and pull request links need no SHA.
- A link to any other web page is the page's own URL. Its copy on the Wayback Machine is listed in `archived-links.json` at the repository root: a page without an entry fails `agent-md/unarchived-url`, and a link that points at the copy itself fails `agent-md/archived-url`.
- A page of `claude.ai` opens only for the account that made it, except under `/public/` and `/share/`. It has no copy and is never sent to the Wayback Machine. A reader on another account cannot open it either, so write what the page says in the skill.

Write the page's own URL, then run `agent-md-rules archive` (`vp exec agent-md-rules archive` from the repository root) and commit `archived-links.json` with the document.
It finds or requests a snapshot for every linked page of the skill documents git lists that has no entry, writes the list, prints `<url> -> <snapshot>` per page it looked up, and exits with an error when a page could not be saved. It also turns links to a copy into the page's own URL, and drops the entries of pages that no document links.
A URL in code or plain text stays as it is.
It needs `web.archive.org` to be reachable, and saving a new page can take minutes.

### Bundle references and use cases

Put detail that is read only under a condition in `references/<topic>.md`, and link each file from `SKILL.md` with the condition:

```markdown
## References

- [lazy widgets](references/lazy-widgets.md): read before registering a widget that loads on demand.
```

Every file under `references/` or `usecases/` must be reached through relative links starting at `SKILL.md`, or it fails `agent-md/unreachable-document`.
Its frontmatter depends on the package:

| Package                               | `references/*.md`                           | `usecases/*.md`                             |
| ------------------------------------- | ------------------------------------------- | ------------------------------------------- |
| has a `name` and no `"private": true` | no frontmatter                              | `description`, optional `metadata.keywords` |
| `"private": true`                     | `description`, optional `metadata.keywords` | `description`, optional `metadata.keywords` |

`metadata.keywords` is one string, and no other key is allowed.
The two list sections are named in the language of the description, `Use cases` and `References` in English or `ユースケース` and `リファレンス` in Japanese; the names of the other language fail `skill-md/section-names`.
Each starts with its list or table, with no sentence before it, and a skill with a `usecases/` directory has a use case section that links each use case.

When the package is published to npm, read [publishing skills with TanStack Intent](references/publish-with-intent.md) before packing it.

### Keep the body within the skill-md rules

- No section about when to use the skill (`When to use`, `使うとき`): the agent decides from `description` before it reads the body. A section about when to use one feature of the subject, such as ``When to use `overrides` ``, passes.
- No numbered step headings (`Step 1`, `1. Name it`, `1) Name it`, `手順 1`) and no ordered list longer than five items in `SKILL.md`; move a long procedure to a use case. A heading that starts with a version, such as `2.0 renames the settings`, passes.
- No wording that expires: dates in prose, `as of`, `currently`, `現時点`.
- An inline code path whose first segment exists next to `SKILL.md` must exist completely.
- Write every command that runs one of the skill's scripts in `SKILL.md` (or its `allowed-tools`) as `${CLAUDE_SKILL_DIR}/scripts/<name>.ts`, because Claude Code replaces `${CLAUDE_SKILL_DIR}` only there. A use case or reference names the script with a link such as `[scripts/check.ts](../scripts/check.ts)`, and a command there fails `skill-md/script-commands-outside-skill-md`.

## Common Mistakes

### HIGH: writing the Intent frontmatter by hand

```markdown
---
name: configure-widgets
description: Use when a Vite app must register widgets with @acme/widgets.
metadata:
  library: "@acme/widgets"
requires:
  - install-widgets
---
```

`metadata`, `requires`, `sources`, `license` and every other field fail `agent-md/frontmatter`.
`agent-md-rules intent` writes them into the packed copy from `package.json`, `## 前提` and the relative links, so the repository keeps only `name` and `description`.

### HIGH: naming a required skill instead of linking it

```markdown
## Prerequisites

Read the install-widgets skill first, see [install](../install-widgets/SKILL.md).
```

This fails `agent-md/heading-form` and `skill-md/no-skill-names`, and the packed skill gets no `requires`, because `agent-md-rules intent` reads `requires` only from `<skill:...>` links under `## 前提` that name a skill of the same package.
Write `## 前提` with `- <skill:@acme/widgets#install-widgets>`.

### HIGH: linking a branch instead of a commit

`https://github.com/acme/upstream/blob/main/docs/guide.md` fails `agent-md/unpinned-url` and silently changes when the branch moves.
Copy the commit SHA from the file's permalink (press `y` on GitHub) and use that.

### MEDIUM: frontmatter on a reference of a published package

A `references/*.md` with frontmatter in a package that has a `name` and is not private fails `agent-md/document-frontmatter`, because TanStack Intent reads references as plain Markdown.
Start the file with its `#` title.

### MEDIUM: a skill from a dependency that is not at the repository root

`agent-md/reference-target` looks for installed skills only in `node_modules/<package>/skills/` under the repository root.
In a workspace monorepo, a package installed only in one workspace is not found there; add it where the root `node_modules` holds it, or point to a skill of the repository.

## Completion

`vp run y8` prints no error for any file under `skills/`.
When it reports a rule, fix the cause named above; the preset has no suppression and no allow list.

## 出典

- [the dialect and the commands](../../README.md)
