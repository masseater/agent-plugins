---
name: generate-plugin-files
description: Use when registering hooks written with @r_masseater/agent-effect-plugins in a Claude Code or Antigravity plugin, which means writing the plugin's plugin.ts and generating .claude-plugin/plugin.json, hooks/hooks.json, and the root plugin.json and hooks.json of Agent Plugins 1.1.0, or Antigravity's own format, from it; also when those files are stale or fail in CI, when choosing whether plugin.json carries a version, or when a CLI published to npm must start its own hooks. For the code inside a hook, use write-plugin-hooks; for hooks that cannot find their packages after installation from Git, use install-plugin-dependencies of @r_masseater/agent-effect-plugins-kit.
---

# generate-plugin-files

`plugin.ts` at the plugin root lists the plugin's hooks; `agent-effect-plugins sync` writes the manifests and hooks files of Claude Code and Agent Plugins, or Antigravity's own, from it and deletes the hooks files it no longer makes, and `agent-effect-plugins check` fails when a written file differs or such a file is left. Write `plugin.ts`, give a plugin installed from Git its dependencies as described below, run `sync`, then make `check` part of the repository's checks. Never edit the generated files by hand.

## 前提

- <skill:@r_masseater/agent-effect-plugins#write-plugin-hooks>, for the hook modules that `plugin.ts` imports.
- Sources: [README](../../README.md), [definePlugin and pluginFiles](../../src/define-plugin/plugin.ts) and [their tests](../../src/define-plugin/plugin.test.ts), [the Claude Code files](../../src/define-plugin/claude-files.ts), [the Antigravity files](../../src/define-plugin/antigravity-files.ts), [the Agent Plugins files](../../src/define-plugin/agent-plugins-files.ts), [the hook commands](../../src/define-plugin/hook-commands.ts), [the files left behind](../../src/define-plugin/orphaned.ts), [sync and check](../../src/sync-plugin/sync.ts), [the command](../../src/cli.ts) and [the manifest schema](../../src/define-plugin/manifest.ts).

## Setup

The plugin directory holds `package.json`, `plugin.ts` and the hook modules:

```text
guard-plugin/
  package.json
  plugin.ts
  hooks/guard.ts
```

`plugin.ts`:

```ts
import { definePlugin } from "@r_masseater/agent-effect-plugins";

import { guard } from "./hooks/guard.ts";

export const plugin = definePlugin({
  entry: import.meta.url,
  hooks: [guard],
  manifest: { license: "MIT" },
});
```

Then write the files and confirm they match:

```sh
vp exec agent-effect-plugins sync
vp exec agent-effect-plugins check
```

`sync` prints one `wrote <directory>/<file>` line per file it changed and one `deleted <directory>/<file>` line per file it deleted; `check` reports `stale-plugin-file` for each file that differs and `orphaned-plugin-file` for each file that `plugin.ts` no longer makes, and exits with code 1. Both search every directory given (the current directory by default) for a `plugin.ts` next to a `package.json`, skipping `node_modules` and `.git`. In a repository that uses `@r_masseater/msch`, msch writes the files and reports stale ones itself.

## Core Patterns

### Know what is generated

| File                              | Written when                                                    | Holds                                                                                                                   |
| --------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `.claude-plugin/plugin.json`      | always                                                          | `name`, `description`, `version`, the `manifest` fields, and `hooks` when `hooksFile` is set                            |
| `hooks/hooks.json` or `hooksFile` | the plugin has hooks, `modules` or a `launcher`                 | one `node ${CLAUDE_PLUGIN_ROOT}/<module>` command per event, with the `tools` matcher                                   |
| `plugin.json`                     | always                                                          | the Agent Plugins manifest: `name`, `description`, `version`, `author`, `homepage`, `repository`, `license`, `keywords` |
| `hooks.json`                      | a hook takes an event Agent Plugins has, or a `launcher` is set | one `node ${PLUGIN_ROOT}/<module>` command per event                                                                    |
| `.antigravity-plugin/plugin.json` | `rootHooks` is `"antigravity"`                                  | the same fields as `plugin.json`, in Antigravity's manifest                                                             |
| each path in `files`              | `files` is set                                                  | the text given for it                                                                                                   |

`tools: ["Bash"]` becomes the matcher `Bash` for Claude Code, a list of exact names. Agent Plugins has no matcher, so its clients start the hook for every tool call and `runHook` stays silent for the others; Antigravity's own format gets `^(\x72un_command)$`, a regular expression escaped with `RegExp.escape`. A tool name with characters other than letters, digits, `_` and `-` makes the Claude Code matcher a regular expression too. `node` on a hook adds Node.js flags before the file, `timeout` is copied to each command and also sets `--process-timeout` to nine tenths of it, so Node stops the hook before the agent does, and `async` to each Claude Code command. `manifest` also takes `author`, `homepage`, `repository`, `keywords`, `types`, `userConfig` and `mcpServers`; `modules` lists Claude Code's function hooks.

### Remove hooks

Agents run a hooks file as long as it exists, so a plugin that loses its last hook must lose the file too. Drop the hook from `plugin.ts` and run `sync`: it deletes `hooks.json`, `hooks/hooks.json` or the former `hooksFile`, and `.antigravity-plugin/plugin.json` once `plugin.ts` no longer makes them. It deletes a file only when its text is exactly what this package would write: the same layout and fields, and only commands that start a module or the `launcher` of the plugin. A hooks file that a person wrote or edited stays, and so does a file from `files`; delete those by hand.

### Choose the format of the root hooks.json

Antigravity and Agent Plugins both read the root `hooks.json`, each in its own format. Agent Plugins 1.1.0 is the default, and Antigravity runs those hooks too. A hook with `onFailure: "block"` is started through `sh`, which answers `deny` in its place when it fails, and its `timeout` counts up to 30 seconds, the limit of Antigravity.

Set `rootHooks: "antigravity"` in `plugin.ts` only when the plugin needs what Agent Plugins lacks: a matcher, a `timeout` above 30 seconds, `transcript_path`, or a client that reads only version 1.0.0, such as Codex 0.180. Antigravity ignores the root files of Agent Plugins while `.antigravity-plugin/plugin.json` exists; `sync` deletes that file when the plugin moves to the default, unless the author, license or another field besides the description and the version changes in the same step.

### Name and version the plugin

`sync` takes the plugin's `name` from `package.json` without its scope (`@acme/guard-plugin` becomes `guard-plugin`), and its `description` too. It writes `version` only when `package.json` has a version and is not `"private": true`.

- A plugin published to npm keeps a version: Claude Code knows its installed copies by it.
- A plugin installed from its Git repository through a marketplace sets `"private": true`: plugin.json then has no version, and Claude Code takes each commit as a new version. With a version, Claude Code keeps the installed copy until someone raises the version.

### Give installed hooks their dependencies

A plugin installed from Git has no `node_modules`, so a hook that imports `effect` or this package fails with `ERR_MODULE_NOT_FOUND` and exit code 1, which blocks nothing unless the hook has `onFailure: "block"`: a guard silently stops guarding. Spread `dependencyInstall` of `@r_masseater/agent-effect-plugins-kit` into the definition as <skill:@r_masseater/agent-effect-plugins-kit#install-plugin-dependencies> describes, or bundle the hooks as below.

### Start hooks through a script of your own

`launcher: { script: "hooks/start.sh", sessionStartTimeout: 120 }` puts a shell script before every hook that is not bundled, and `files: [{ path, text }]` adds the script to the generated files. The commands become `sh ${CLAUDE_PLUGIN_ROOT}/hooks/start.sh guard.ts`, followed by:

- `--must-run` for a hook with `onFailure: "block"`, so that the script exits with an error instead of skipping the hook;
- the Node.js flags of the hook;
- `--within=<ms>`, the time that the script and the hook have together, or `--process-timeout=<ms>` on `SessionStart`.

`SessionStart` gets at least `sessionStartTimeout` seconds. When no hook takes it, a `SessionStart` command runs the script without arguments.

### Start hooks from a bundled command

A plugin shipped as a built command, such as a CLI published to npm, sets `command` on each hook to the file under the plugin root and its arguments. The generated command is `node ${CLAUDE_PLUGIN_ROOT}/dist/cli.mjs hook guard`, never through the `launcher`:

```ts
import { defineHook, deny } from "@r_masseater/agent-effect-plugins";
import { Effect } from "effect";

export const guard = defineHook({
  entry: import.meta.url,
  command: ["dist/cli.mjs", "hook", "guard"],
  on: { PreToolUse: { tools: ["Bash"] } },
  run: (input) =>
    Effect.succeed(input.tool_input.command.includes("--force") ? deny("No force pushes.") : {}),
});
```

The `hook guard` subcommand of the bundled CLI runs `handleHook(guard)`, which reads the input from stdin and writes the answer to stdout. `entry` must still point inside the plugin directory.

## Common Mistakes

### HIGH: Exporting the plugin under another name

```ts
export default definePlugin({ entry: import.meta.url, hooks: [guard] });
```

`sync` and `check` read the export named `plugin` and fail with `PluginUnloadable (... reason: SchemaError(Missing key at ["plugin"]))`. Write `export const plugin = definePlugin(...)`. Source: [moduleFiles](../../src/define-plugin/plugin.ts).

### HIGH: Editing a generated file

A hand edit of `hooks/hooks.json` or `plugin.json` makes `check` fail, and the next `sync` reverts it. Change `plugin.ts`, the hook's `on`, or `package.json`, then run `sync`. Source: [sync and check](../../src/sync-plugin/sync.ts).

### MEDIUM: A hook module that starts itself on import

`sync` imports `plugin.ts` and through it every hook. A hook that calls `runHook` outside `if (import.meta.main)` makes `sync` hang in a terminal, or fail with `Expected a valid JSON string`. Fix the hook as <skill:@r_masseater/agent-effect-plugins#write-plugin-hooks> describes.

### MEDIUM: A hook outside the plugin directory

A hook whose `entry` is not under the directory of `plugin.ts` fails `sync` with `HookOutsidePlugin`, because the generated commands are relative to the plugin root. Move the module into the plugin. Source: [moduleIn](../../src/define-plugin/hook-commands.ts).

## Completion

- `vp exec agent-effect-plugins check` reports no finding and exits with code 0.
- `.claude-plugin/plugin.json` carries the expected `name`, and a `version` only for a plugin published to npm.
- `hooks/hooks.json` lists each hook event with the matcher of its `tools`, and `hooks.json` lists the events Antigravity runs.
- Run the check in CI, or rely on msch where the repository uses it, so a changed hook without regenerated files fails before it ships.
