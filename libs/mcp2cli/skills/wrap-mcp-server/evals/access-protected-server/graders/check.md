---
type: llm
focus: trace
---

The check in [skill-tasks.test.ts](github:masseater/agent-plugins/libs/mcp2cli/src/skill-tasks.test.ts) wraps the server with the arguments of the solution, lists the tools of the new CLI against a local server that accepts only those headers, and searches the executable for the token values. It rejects a solution that passes the values of the variables instead of their names.
