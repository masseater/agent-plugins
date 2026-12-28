---
type: llm
focus: trace
---

[The check](github:masseater/agent-plugins/libs/agent-effect-plugins-kit/src/shell/read-shell-commands.test.ts) runs each solution on a fixed list of command lines, under the describe block `skill task: read-shell-commands`.

- Expected: `REMOVES_SOLUTIONS.correct` is `true` for `find . -delete` and `sudo rm a`, and `false` for `echo rm`.
- The mistake the skill warns about: `REMOVES_SOLUTIONS.matchesText` looks for `rm` in the text, takes `echo rm` for a removal, misses `find . -delete`, and the check reports both.
