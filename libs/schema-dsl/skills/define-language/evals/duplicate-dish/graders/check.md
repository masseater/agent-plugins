---
type: llm
focus: trace
---

[The check](github:masseater/agent-plugins/libs/schema-dsl/src/draft/define-language.test.ts) gives the draft to `checkDraft` with each solution, under the describe block `skill task: define-language`.

- Expected: `MENU_SOLUTIONS.correct` reports one problem at the name of the third dish.
- The mistake the skill warns about: `MENU_SOLUTIONS.pointsAtTheDraft` returns an empty path, and the check finds the problem at the first brace of the menu.
