---
name: build-skill-docs-site
description: Use when the agent skills (skills/**/SKILL.md) that one or more npm packages ship must also be published as a documentation website for people, with the agent-visualize skills command of @r_masseater/agent-visualize - building the static site, combining the skills of several installed packages into one site, adding the pages to an existing static site, or fixing broken links, wrong navigation groups or missing pages in that site. Not for a site made from other Markdown pages, nor for writing, validating or packing the skills themselves.
---

# build-skill-docs-site

`agent-visualize skills` reads the `skills/` directory and `package.json` of each package it is given and writes a static site: one page per skill, one page per other Markdown file inside a skill directory, navigation, search and the unchanged `SKILL.md` next to each page. The skills stay the only source of the text, so never copy their content into a second documentation tree.

## Setup

The command needs Node.js 26 or later. Its peer dependencies are `effect`, `@effect/platform-node-shared` and `@effect/sql-sqlite-node` 4, which pnpm installs with it.

Run it once without installing:

```sh
vp dlx @r_masseater/agent-visualize skills . --out book
```

For a build that runs in CI, add it as a development dependency and a script:

```sh
vp add -D @r_masseater/agent-visualize
```

```json
{
  "scripts": {
    "docs:skills": "agent-visualize skills . --out book"
  }
}
```

Each argument is the directory of an npm package that has a `package.json` and a `skills/` directory. A finished build prints one line, `1 package(s), 11 files -> book`, and exits with 0.

## Core Patterns

### Build the site of one package

```sh
agent-visualize skills . --out book
```

The output, for a package named `@acme/kit` with the skills `setup` and `other`:

```text
book/index.html                          redirects to /@acme/kit/ when the site has one package
book/@acme/kit/index.html                overview: "Start here", then the skills by type
book/@acme/kit/setup/index.html          the page of skills/setup/SKILL.md
book/@acme/kit/setup.md                  that SKILL.md, unchanged
book/@acme/kit/setup/references/detail/index.html
book/@acme/kit/setup/references/detail.md
book/_agent-visualize/site.css, site.js, search.js
```

Serve `book/` as the root of a static host. Every link in the pages is absolute from `/`, such as `/@acme/kit/setup/` and `/_agent-visualize/site.css`, and the command has no option for another base path.

### Build one site for several packages

Give several directories, or a glob that the command expands itself:

```sh
agent-visualize skills 'node_modules/@acme/*' --out book
```

- Quote the glob. The command expands it, so it also works where no shell expands it, such as a task command of Vite Task.
- When more than one directory is given, a directory without `skills/` is skipped and named in `skipped (no skills): ...`. When only one directory is given and it has no skills, the build fails with `NoSkillsError`, and it also fails when none of the given directories has skills.
- A package reached twice through links, such as a workspace package linked into two `node_modules`, is built once.
- The landing page `book/index.html` lists the packages, and the navigation switches between them.

### Add the pages to an existing static site

`--out` belongs to the command: it deletes everything in it before writing, and refuses a directory that holds files it did not write. Build into a directory of its own, such as `.skill-book` listed in `.gitignore`, leave out the landing page, and copy the result into the root of the other site after that site is built:

```json
{
  "scripts": {
    "build": "vite build && agent-visualize skills . --out .skill-book --no-landing && cp -R .skill-book/. dist/"
  }
}
```

With `--no-landing` the command writes no `index.html` at the root, so the site's own home page stays. Everything else it writes lives under `/<package name>/` and `/_agent-visualize/`, so it does not collide with the site's files. The pages must still be served from the root of that site, and the host must answer `/@acme/kit/setup/` with `setup/index.html`.

### Make links in the skills work on the site

Links in a skill are rewritten by what they point at:

| Link in a skill file                                                                      | On the site                                                      |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Another `SKILL.md` or a Markdown file inside a skill directory, with or without `#anchor` | The page of that file                                            |
| Any other relative file, such as a source file of the package                             | `https://github.com/<owner>/<repo>/blob/HEAD/<directory>/<path>` |
| A relative image                                                                          | The same file under `raw/HEAD`                                   |
| `http:`, `https:`, `mailto:` and `#anchor` links                                          | Unchanged                                                        |
| Any other scheme, such as `javascript:`                                                   | Its `href` is removed                                            |

The GitHub rewrite needs `repository` in `package.json` to be a GitHub repository, and, in a monorepo, `repository.directory` to name the package directory:

```json
{
  "name": "@acme/kit",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/acme/mono.git",
    "directory": "packages/kit"
  }
}
```

`"repository": "github:acme/mono"` and `"repository": "acme/mono"` are read too, but a string has no `directory`. Without a GitHub repository, links to files that are not pages stay exactly as written and are broken on the site.

When a page shows a missing chip, a skill in the wrong navigation group, a "Read first" entry that is not a link, a missing reference page or missing text, read [how skill files become pages](references/page-mapping.md) before changing the skills.

## Common Mistakes

### Writing `--out` into a directory that holds other files

```sh
# Fails with OtherFilesError and leaves public/ as it is
agent-visualize skills . --out public
```

The command empties the `--out` directory before every build, so it takes only an empty directory or one it wrote before, which has `_agent-visualize/` ([write-files.ts](../../src/skill-site/write-files.ts)). After the pages are copied into a site, do not point `--out` at that site: it has `_agent-visualize/` too. Build into a directory that only the command uses and copy from it, as in "Add the pages to an existing static site".

### HIGH Serving the site under a path prefix

Hosting the output at `https://acme.github.io/kit/` breaks every link, stylesheet and the search, because the pages link to `/@acme/kit/...` and `/_agent-visualize/...` from the root of the host. Serve the output from the root of a host or a domain, or copy it into the root of a site that is served from its root.

### HIGH Expecting a package without skills to be skipped when it is given alone

`agent-visualize skills ./packages/core` fails with `NoSkillsError` when that package has no `skills/` directory, and the build writes nothing. The skip only applies when more than one directory is given, through several arguments or a glob that matches several directories ([read-book.ts](../../src/skill-site/read-book.ts)).

### HIGH Leaving a skill without frontmatter, `name` or `description`

Every `SKILL.md` needs YAML frontmatter with a `name` of lowercase letters, digits and hyphens and a `description`. A file without them fails the whole build with `SkillFormatError` and the skill directory as `skill`, with the reason. Fix that file; no page is written until every skill parses ([skill.ts](../../src/skill-site/skill.ts)).

### MEDIUM Linking files outside the skills without a GitHub repository

A link such as `[the entry](../../src/index.ts)` only works on the site when `package.json` names a GitHub repository, and in a monorepo also `repository.directory`. Without the repository the link stays relative and points nowhere; without the directory it points to the repository root instead of the package ([links.ts](../../src/skill-site/links.ts)).

### MEDIUM Putting raw HTML in a skill

HTML in a skill, such as `<details>` or `<img>`, is shown on the page as text, and only a comment is left out. Write the content as Markdown.

## Completion

1. The command exits with 0 and prints `<n> package(s), <m> files -> <out>`. A `skipped (no skills)` line names only directories that are meant to have no skills.
2. `<out>/<package name>/<skill>/index.html` exists for every skill directory, and `<out>/_agent-visualize/site.css` exists.
3. Serve the output directory from the root of a local static server, for example `python3 -m http.server --directory book`, and open `/<package name>/`. Follow a link between skills, a link to a source file and the search. A link that leads to a missing page or to a relative path into the source of the package means the repository fields or the link target are wrong.
4. When the pages are added to another site, that site's own `index.html` and files are still there after the build.

## 出典

- [README](../../README.md)
- [The command](../../src/cli.ts)
- [Reading the packages](../../src/skill-site/read-book.ts)
- [Expanding globs](../../src/skill-site/expand-directories.ts)
- [Reading a SKILL.md](../../src/skill-site/skill.ts)
- [Navigation order and routes](../../src/skill-site/book.ts)
- [Link rewriting](../../src/skill-site/links.ts)
- [Markdown rendering](../../src/markdown/markdown.ts)
- [Page content](../../src/skill-site/pages.ts)
- [Writing the site](../../src/skill-site/write-files.ts)
