# Give an installed guard its packages

## Task

The plugin `guard` has a working hook in `hooks/guard.ts`, and `plugin.ts` registers it. The plugin is installed from its Git repository, so the installed copy has no `node_modules`, yet the hook imports `effect`. Change `plugin.ts` so that the hook runs in Claude Code and in Antigravity.

## Fixture

A pnpm workspace with a registry and a patch, and the plugin under `plugins/guard`. The check creates it.

## Check

[The check](../../../src/dependency-install/dependency-install.test.ts) generates the files of the plugin, under the describe block `skill task: install-plugin-dependencies`.

- Expected: both hooks files start the guard through `hooks/install-deps.sh`, which carries the registry, and the patch is among the files.
- The mistake the skill warns about: a definition without `dependencyInstall` starts the guard with plain `node`, and the check reports it.
