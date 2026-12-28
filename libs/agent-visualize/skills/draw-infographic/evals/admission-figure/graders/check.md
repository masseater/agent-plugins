---
type: llm
focus: trace
---

[The task check](github:masseater/agent-plugins/libs/agent-visualize/src/figure/skill-tasks.test.ts) renders a solution in both themes and reports a problem when it does not render, when the page is not sized to the drawing, when the dark file has no dark background, or when fewer than six icons are drawn. It passes the expected solution ([correct.txt](../correct.txt)) and rejects a figure without icons ([no-icons.txt](../no-icons.txt)) and one with a kind that does not exist ([unknown-kind.txt](../unknown-kind.txt)). To grade a consumer's `figure.ts`, copy it next to `correct.txt` under a new name and grade that name in the test.
