---
name: install-plugin-dependencies
description: Use when the hooks of a Claude Code or Antigravity plugin cannot find effect or other npm packages after the plugin is installed from a Git marketplace, such as ERR_MODULE_NOT_FOUND from a hook, a guard that silently stops guarding, or the message that hooks were skipped because installing their packages failed; or when writing the plugin.ts of a new plugin that is installed from Git. Covers dependencyInstall from @r_masseater/agent-effect-plugins-kit, what its install-deps.sh does at run time, and where the packages must be listed. For the rest of plugin.ts, use generate-plugin-files of @r_masseater/agent-effect-plugins.
---

# install-plugin-dependencies

Claude Code and Antigravity run each hook with `node` from the installed plugin directory. A plugin installed from Git has no `node_modules` there. Spread `dependencyInstall` into `plugin.ts`, list the runtime packages under `dependencies`, and generate the files again.

## Setup

```sh
vp add -D @r_masseater/agent-effect-plugins-kit
```

```ts
import { definePlugin } from "@r_masseater/agent-effect-plugins";
import { dependencyInstall } from "@r_masseater/agent-effect-plugins-kit/dependency-install";

import { guard } from "./hooks/guard.ts";

const install = await dependencyInstall(import.meta.url);

export const plugin = definePlugin({
  entry: import.meta.url,
  hooks: [guard],
  ...install,
  manifest: { license: "MIT" },
});
```

Then run `vp exec agent-effect-plugins sync`, or let msch write the files.

## Core Patterns

### Know what runs before a hook

Every hook then starts through `sh ${CLAUDE_PLUGIN_ROOT}/hooks/install-deps.sh <module>`. The script installs the `dependencies` of `package.json` with `pnpm install --prod` into `packages/<checksum>` of the plugin data directory (`CLAUDE_PLUGIN_DATA` or `PLUGIN_DATA`), where the checksum covers `package.json`, the script and the patches, links them as the plugin's `node_modules`, and runs the hook with `NODE_USE_ENV_PROXY=1` and `NODE_COMPILE_CACHE` in the data directory. When no hook takes `SessionStart`, `sync` adds a `SessionStart` command that only installs; otherwise the plugin's `SessionStart` hooks install first. A `timeout` on `SessionStart` is raised to at least 120 seconds, because the first installation needs the time; Claude Code gets no `timeout` when the hook sets none, and Antigravity's own format, whose default is 30, always gets 120. Agent Plugins has no `timeout`: Antigravity stops such a command after 30 seconds, and the next hook takes over the installation. On the other events `--within` takes the place of `--process-timeout`: the script starts Node.js with what the installation left of it.

- Put every package a hook imports at run time in `dependencies`, including `@r_masseater/agent-effect-plugins`, `effect`, `@effect/platform-node-shared` and `@effect/sql-sqlite-node`; `devDependencies` are not installed.
- When the plugin sits in a pnpm workspace, `sync` and msch copy the workspace's `registry`, `allowBuilds` and `patchedDependencies` into the script and its patch files into `hooks/patches/`, so the installed copy uses the repository's registry, build approvals and patched packages. A patch for a package that the plugin does not install is ignored.
- A hook with `onFailure: "block"` gets `--must-run`: where the points below say that hooks are skipped with exit code 0, it exits with code 1, and the agent stops what it guards.
- The script needs `pnpm` on `PATH` and access to the registry. When the installation fails, the hooks are skipped with exit code 0 and the installation is tried again 5 minutes later, and the script prints why, with the end of `install.log` in the plugin data directory. Claude Code adds that text to the conversation on `SessionStart` and `UserPromptSubmit`. Under Antigravity it goes to stderr only.
- A hook that must run where packages cannot be installed is bundled instead: set `command` as in <skill:@r_masseater/agent-effect-plugins#generate-plugin-files>. `dependencyInstall` then still installs the packages on `SessionStart` for the plugin's other code.
- Two versions of the plugin that share the data directory, such as in a session that was open during an update, each keep their own packages. Sets that were installed more than 14 days ago are removed after a new installation, and a hook that needs one again installs it again.
- When the plugin already has a `node_modules` that the script did not link, the script only runs the hook.
- A script that a skill starts with `node` resolves the same `node_modules` once a `SessionStart` command has linked them, so a plugin whose code runs only from its skills spreads `dependencyInstall` too.
- While another process is installing, a hook waits up to `HOOK_DEPS_WAIT_SECONDS` (8 by default) and is skipped with exit code 0 if the install has not finished. The next hook takes over from a process that was stopped while it installed. Without a plugin data directory the hook is skipped too. Both print why in the same way.

## Common Mistakes

### Critical: A plugin installed from Git without `dependencyInstall`

The hooks cannot resolve their imports in the installed copy, fail with exit code 1 on every call, and block nothing. Spread `dependencyInstall` and list the runtime packages under `dependencies`. Source: [the installer](../../src/dependency-install/install-deps.ts).

### HIGH: A lockfile in the plugin directory

Claude Code installs the dependencies from a `bun.lock`, `npm-shrinkwrap.json` or `package-lock.json` in the plugin directory into every cached copy of the plugin, without the patches of `pnpm-workspace.yaml`, and keeps each old copy for 14 days. The script then finds `node_modules` and installs nothing. Commit no lockfile there; msch reports one. Source: [Claude Code's plugin dependencies](https://code.claude.com/docs/en/plugins/loading.md).

### HIGH: Runtime packages in `devDependencies`

The installer runs `pnpm install --prod`, so a hook whose `effect` is a dev dependency still fails after installation. Source: [the installer](../../src/dependency-install/install-deps.ts).

## Completion

- `hooks/hooks.json` starts each hook with `sh ${CLAUDE_PLUGIN_ROOT}/hooks/install-deps.sh <module>`, and `hooks/install-deps.sh` exists.
- In a copy of the plugin without `node_modules`, `CLAUDE_PLUGIN_ROOT=<copy> CLAUDE_PLUGIN_DATA=<empty directory> sh <copy>/hooks/install-deps.sh` exits with code 0, prints nothing and links `node_modules`.
