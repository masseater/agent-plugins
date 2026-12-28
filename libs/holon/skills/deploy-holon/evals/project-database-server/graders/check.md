---
type: llm
focus: trace
---

[The check](github:masseater/agent-plugins/libs/holon/src/deploy/holon.test.ts) plans each solution without deploying it, under the describe block `skill task: deploy-holon`, and lists the migrations that the databases apply.

- Expected: `DATABASE_SOLUTIONS.correct` applies the migrations of the package.
- The mistake the skill warns about: `DATABASE_SOLUTIONS.withoutTables` declares the database without them, and the check finds that none are applied.
