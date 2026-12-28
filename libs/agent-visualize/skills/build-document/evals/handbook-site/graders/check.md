---
type: llm
focus: trace
---

[The task check](github:masseater/agent-plugins/libs/agent-visualize/src/site/skill-tasks.test.ts) builds the outline and reports a problem when it does not build, when the page of the steps is missing, when the sidebar has no Work heading, or when the first page does not link to the steps. It passes the expected solution ([correct.txt](../correct.txt) with [overview.md](../overview.md) and [steps.md](../steps.md)) and rejects an outline that leaves out a linked page ([unlisted-page.txt](../unlisted-page.txt)) and one without the heading ([no-group.txt](../no-group.txt)). To grade a consumer's outline, copy it next to `correct.txt` under a new name and grade that name in the test.
