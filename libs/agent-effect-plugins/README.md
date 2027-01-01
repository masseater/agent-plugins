# @r_masseater/agent-effect-plugins

Write agent plugin hooks with [Effect](https://effect.website) once, with typed input and answers, and run them in Claude Code and in [Antigravity](https://antigravity.google). The same definitions generate the `plugin.json` and `hooks.json` of Claude Code and of the [Agent Plugins](https://github.com/agentplugins/agent-plugins-spec) 1.1.0 standard, which Antigravity and its other clients read, so the files never drift from the code.

This package covers those three formats and nothing else. What several plugins need beyond them, such as installing the packages of a hook, is in [@r_masseater/agent-effect-plugins-kit](https://www.npmjs.com/package/@r_masseater/agent-effect-plugins-kit).

It requires Node.js 26 or later and Effect 4.

```sh
vp add @r_masseater/agent-effect-plugins effect @effect/platform-node-shared @effect/sql-sqlite-node
vp add -D @anthropic-ai/claude-agent-sdk
```

The Agent SDK is an optional peer: the tool input types come from it, and a hook needs it only to type-check.

## Core Concepts

- **Hook definition**: one `defineHook` call that names the events and tools and holds the code.
- **Answer**: what `run` returns, such as `deny`, `allow`, `addContext` or nothing.
- **Three formats**: the same definition generates the files of Claude Code and of Agent Plugins, or of Antigravity's own format, and is translated at run time.

## Write a hook

```ts
// hooks/guard.ts
import { defineHook, deny, runHook } from "@r_masseater/agent-effect-plugins";
import { Effect } from "effect";

export const guard = defineHook({
  entry: import.meta.url,
  on: { PreToolUse: { tools: ["Bash"] } },
  run: (input) =>
    Effect.succeed(input.tool_input.command.startsWith("rm -rf") ? deny("Not here.") : {}),
});

if (import.meta.main) runHook(guard, "my-plugin");
```

`on` takes any of the hook events. For the tool events (`PreToolUse`, `PostToolUse`, `PostToolUseFailure`, `PermissionRequest` and `PermissionDenied`), `tools` lists the tools and types `tool_input`; `matcher` takes a raw matcher instead. Leave `timeout` out so the agent's default applies; set it, on the hook or on one event, only for a hook that needs longer. `node` passes options to node, such as `--use-env-proxy`. `async: true` lets Claude Code run the hook in the background. `onFailure: "block"` stops the tool call or the prompt when the hook crashes, cannot start or runs out of time; without it, both agents go on as if the hook had said nothing.

`run` returns an Effect of the answer: `{}` to say nothing, `deny`, `allow` or `addContext`, or any answer the event accepts. To block, return `deny(reason)` on `PreToolUse` and `{ decision: "block", reason }` on the other events that can be blocked. `runHook` provides the Node.js platform and OTLP tracing; use `runHookWithServices` to add services, or run `handleHook(hook)` in your own program.

The same hook runs in the clients of Agent Plugins, such as Antigravity. `runHook` tells the formats apart by their input, gives the hook the Claude Code input it stands for, and turns the answer back:

| Event            | Answer in Agent Plugins                                                                         |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| SessionStart     | `addContext` becomes `additional_context`                                                       |
| UserPromptSubmit | `addContext` becomes `additional_context`, a block denies the prompt                            |
| PreToolUse       | `deny` and `allow` become the decision; `ask`, and `allow` with `updatedInput`, give no opinion |
| PostToolUse      | `addContext` and the reason of a block become `additional_context`                              |
| Stop             | a block continues the turn unless it is already a continuation                                  |

A call's `tool_profile` gives the tool its Claude Code name: `shell` is `Bash`, `file.read` is `Read`, `web.fetch` is `WebFetch`, `web.search` is `WebSearch`, and an `mcp` tool gets a name that starts with `mcp__` and ends with its own. `file.modify` runs the hook once per file as `Edit` or `Write`, and one denial denies the call. Without a profile, Antigravity's tools get the names below and any other tool keeps its own.

In Antigravity's own format, which `rootHooks: "antigravity"` in `plugin.ts` selects, the events map as follows:

| Claude Code      | Antigravity   | Answer in Antigravity                                                 |
| ---------------- | ------------- | --------------------------------------------------------------------- |
| SessionStart     | SessionStart  | `addContext` becomes an injected system message                       |
| UserPromptSubmit | PreInvocation | runs once per prompt; `addContext` is injected, a block ends the turn |
| PreToolUse       | PreToolUse    | `allow`, `deny` and `ask` become the decision                         |
| PostToolUse      | PostToolUse   | nothing                                                               |
| Stop             | Stop          | a block continues the turn unless it is already a continuation        |

Tool names follow: `Bash` is `run_command`, `Read` is `read_file`, `Write` is `write_file`, `Edit` is `edit_file`, `WebSearch` is `search_web`, `AskUserQuestion` is `ask_question`, `Skill` is `lookup_skill` or `lookup_skills`, and an MCP tool is `call_mcp_tool` or `mcp_<server>_<tool>`. Antigravity has no counterpart of `Glob`, `Grep`, `NotebookEdit` and `WebFetch`. `mcp_my_server_push` does not say where the server's name ends, so the hook gets the name that its `tools` or `matcher` lists, here `mcp__my_server__push`. Other events, and Claude Code's function hooks, stay in Claude Code only in both formats.

To type an MCP tool's input, augment `ToolInputs`:

```ts
declare module "@r_masseater/agent-effect-plugins" {
  interface ToolInputs {
    mcp__github__push_files: { owner: string; repo: string };
  }
}
```

## Describe the plugin

```ts
// plugin.ts, at the plugin root
import { definePlugin } from "@r_masseater/agent-effect-plugins";

import { guard } from "./hooks/guard.ts";

export const plugin = definePlugin({
  entry: import.meta.url,
  hooks: [guard],
  manifest: { license: "MIT" },
});
```

`pluginFiles(plugin, { name, description, version })` returns the text of `.claude-plugin/plugin.json` and the hooks file for Claude Code, and of the root `plugin.json` and `hooks.json` for the clients of Agent Plugins 1.1.0, including Antigravity. With `rootHooks: "antigravity"`, the root `hooks.json` is in Antigravity's own format next to `.antigravity-plugin/plugin.json`, and the root `plugin.json` follows Agent Plugins 1.0.0 for clients that reject 1.1.0, such as Codex 0.180. The fields come from the caller, usually the plugin's `package.json`. Agent Plugins allows only lowercase letters, digits, single hyphens and periods in a name, so any other name fails. Pass `version` only for a package published on npm, whose installed copies Claude Code knows by that version; without it, plugin.json gets no `version`, so Claude Code takes each commit of a plugin installed from the repository as a new version. `agent-effect-plugins sync` and msch pass it unless the package is private. `modules` lists Claude Code's function hooks. A plugin that ships its hooks bundled, such as a command published to npm, sets `command` on the hook to the file under the plugin root and its arguments, like `["dist/main.mjs", "hook"]`, and runs `handleHook` there.

`launcher` puts a shell script under `hooks/` before every hook that `node` would start, and `files` adds files to the generated ones. The script gets the hook's path from `hooks/`, then `--must-run` for a hook with `onFailure: "block"`, the flags of Node.js, and `--within=<ms>`, the time that the script and the hook have together. On `SessionStart` it gets at least `sessionStartTimeout` seconds, and it runs without arguments there when no hook takes that event.

Write the files with the command, or let `@r_masseater/msch` write them and report them when they are stale:

```sh
vp exec agent-effect-plugins sync [directory...]
vp exec agent-effect-plugins check [directory...]
```

Both look for each `plugin.ts` next to a `package.json` under the directories. `check` fails when a file differs from what `plugin.ts` makes, and when a hooks file or an Antigravity manifest is left that `plugin.ts` no longer makes; `sync` deletes such a file. Only a file in the exact form that this package writes counts, so a hooks file that you wrote or edited yourself stays.

A tool that writes the files itself does the same with `staleFiles(files, current)` and `orphanedFiles(files, read)`, where `files` is the result of `pluginFiles` and `read` returns an Effect of the text at a path of the plugin. Call `orphanedFiles` before writing anything: the old `.claude-plugin/plugin.json` is what names a hooks file that `hooksFile` put elsewhere.

## Agent skills

The package ships two agent skills in `skills/`: `write-plugin-hooks` for the code of a hook, and `generate-plugin-files` for `plugin.ts` and the files generated from it. Add `permissions: { "@r_masseater/agent-effect-plugins": { skills: true } }` to `pnpm-workspace.yaml` and `vp install` links them into the skill directories of your agents.

## Published on

[npm](https://www.npmjs.com/package/@r_masseater/agent-effect-plugins). The source lives in [masseater/agent-plugins](https://github.com/masseater/agent-plugins/tree/main/libs/agent-effect-plugins).
