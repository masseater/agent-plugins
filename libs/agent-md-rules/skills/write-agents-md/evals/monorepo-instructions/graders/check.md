---
type: llm
focus: trace
---

The starting files are `AGENTS_START` in [the fixture](github:masseater/agent-plugins/libs/agent-md-rules/src/generate-intent/write-agent-skills.test.fixture.ts).

[The task check](github:masseater/agent-plugins/libs/agent-md-rules/src/generate-intent/write-agent-skills.boundary.test.ts) lays a solution over those files, lints them with that config, and checks that both files exist and that the workspace file states the insertion order rule. `AGENTS_CORRECT` passes; `AGENTS_SECTIONED` (a `## Rules` section in the workspace file, a directory tree and a two-sentence tech stack in the root file) fails. To grade another attempt, add its files as a constant of the fixture and a case that expects an empty list of problems.
