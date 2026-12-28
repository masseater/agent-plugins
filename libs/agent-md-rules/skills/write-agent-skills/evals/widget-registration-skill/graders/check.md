---
type: llm
focus: trace
---

The starting files are `SKILL_START` in [the fixture](github:masseater/agent-plugins/libs/agent-md-rules/src/generate-intent/write-agent-skills.test.fixture.ts).

[The task check](github:masseater/agent-plugins/libs/agent-md-rules/src/generate-intent/write-agent-skills.boundary.test.ts) lays a solution over those files, lints them with `recommended()` and `agentMdRules()`, and runs the Intent frontmatter writer on the new skill. `SKILL_CORRECT` passes; `SKILL_HAND_WRITTEN_INTENT` (Intent fields written by hand, a `## Prerequisites` section that names the skill, a branch link, an unarchived page and a reference with frontmatter) and `SKILL_RELATIVE_PREREQUISITE` (the prerequisite linked by path) fail. To grade another attempt, add its files as a constant of the fixture and a case that expects an empty list of problems.
