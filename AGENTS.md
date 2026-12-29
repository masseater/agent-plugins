# agent-plugins

This repository holds masseater's agent plugins under `plugins/<plugin>/` and, under `libs/<name>/`, the npm packages `@r_masseater/<name>` that people and tools use to write for or work with AI agents. `tools/` holds the checks that cover every plugin. Follow `mstyle`, which routes each task to the relevant use case and underlying principles.

## Tech stack

Hooks and scripts are written in TypeScript with Effect and run directly on Node.js.

## Commands

- `./node_modules/.bin/vp check` checks formatting, lint rules, and types.
- Run a single test file with `vp test run <file>` inside that plugin's directory; test files live next to their modules.
- `vp run ci` runs every check and test. The `verify` workflow runs it on each push to main, then starts `release`, which publishes the versions that are not out yet and opens the release pull request that raises the versions of the changed packages. Leave the `version` of a package under `libs/` alone in every other pull request.

## Rules

- A plugin installs its dependencies from npm on the user's machine, so `plugins/` names a published version of a package from `libs/`, never `workspace:*`. Publish the package first, then raise the version in the plugin.
- Packages under `libs/` use each other through `workspace:*` and the packages of other repositories through the catalog. Nothing in ecosystems may depend on this repository.
- Principle changes accumulate in a single open pull request for the owner to review and merge together; agents must never merge it.
- A command hook whose `command` in `plugin.ts` is `hooks/generated/<name>.js` runs without installed packages. The `hook-bundle` task (run by `verify`) bundles its entry there and fails if the output is uncommitted; edit the entry, never the bundle.
- A mod (a hook module listed under `modules` in `hooks/hooks.json`) may import only its own files and `claude-code`, so external packages such as Effect are imported from a sibling `vendor/<package>.js`. The `mod-vendor` task (run by `verify`) bundles the symbols that mods import from installed packages into `vendor/` without minification, with the type declarations they need stripped of comments, failing if the output is uncommitted, if any vendored file exceeds 1 MiB, or if the JavaScript a mod loads exceeds Claude Code's 8 MiB limit. Mods import each other as `./<name>.js`. Node.js does not resolve such an import to the `.ts` file, so a file that code outside the mod imports too may import only `./vendor/*.js`. `prepare` runs the `mod-types` task, which writes the `claude-code` declarations from the `@anthropic-ai/claude-code` package installed for the checks to `plugins/<plugin>/.claude-plugin/types/claude-code/index.d.ts` for every plugin that defines a mod.
