---
type: llm
focus: trace
---

[The task check](github:masseater/agent-plugins/libs/agent-effect-plugins/src/sync-plugin/skill-tasks.test.ts), the describe block `skill task: write-plugin-hooks`. Run it on a solution with `WRITE_PLUGIN_HOOKS_CANDIDATE=<plugin directory> vp test run src/sync-plugin/skill-tasks.test.ts` in the package directory; without the variable it grades the reference solution. The check copies the directory, replaces `package.json` with the one above and links the dependencies, then:

- pipes Claude Code `PreToolUse` inputs for `git push --force origin main` and `git push -f origin main` into `node hooks/guard.ts` and expects a `deny` answer with a reason;
- expects no output for `git push origin main`;
- pipes Antigravity's `run_command` input for `git push --force origin main` and expects `{"decision":"deny","reason":...}`;
- imports `hooks/guard.ts` with closed stdin and expects no error, exit code 0, and an exported hook whose `PreToolUse` tools include `Bash` and whose `entry` is the file.

The mistake it rejects: calling `runHook` at the top level of the module, which runs the hook whenever the plugin generator imports it.
