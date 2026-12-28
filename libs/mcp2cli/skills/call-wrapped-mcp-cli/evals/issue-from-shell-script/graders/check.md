---
type: llm
focus: trace
---

The check in [skill-tasks.test.ts](github:masseater/agent-plugins/libs/mcp2cli/src/skill-tasks.test.ts) runs the arguments of the solution against a local server whose `issue_get` describes `id` in words, without a type, and reports an error for any id that is not a string. It rejects a solution that passes the id as the flag `--id 12345`, which the CLI sends as a number.
