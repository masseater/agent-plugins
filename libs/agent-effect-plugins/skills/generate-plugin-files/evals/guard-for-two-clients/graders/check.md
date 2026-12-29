---
type: llm
focus: trace
---

[The task check](github:masseater/agent-plugins/libs/agent-effect-plugins/src/sync-plugin/skill-tasks.test.ts), the describe block `skill task: generate-plugin-files`. Run it on a solution with `GENERATE_PLUGIN_FILES_CANDIDATE=<plugin directory> vp test run src/sync-plugin/skill-tasks.test.ts` in the package directory; without the variable it writes the reference `plugin.ts`, generates the files and grades them. The check expects:

- `plugin.ts` exists, loads, and the generated files match it (what `agent-effect-plugins check` verifies);
- `.claude-plugin/plugin.json` is named `guard-plugin` and has no `version`;
- `hooks/hooks.json` starts the guard for `Bash` with `node --process-timeout=9000ms ${CLAUDE_PLUGIN_ROOT}/hooks/guard.ts` (nine tenths of the hook's 10-second `timeout`);
- the root `hooks.json` is in the format of Agent Plugins 1.1.0 and starts the guard on `PreToolUse` with `node --process-timeout=9000ms ${PLUGIN_ROOT}/hooks/guard.ts`;
- the root `plugin.json` follows Agent Plugins 1.1.0.

The mistake it rejects: a `plugin.ts` that exports the plugin as `export default`.
