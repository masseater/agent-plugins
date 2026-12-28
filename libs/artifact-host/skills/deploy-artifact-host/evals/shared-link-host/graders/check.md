---
type: llm
focus: trace
---

[The check](github:masseater/agent-plugins/libs/artifact-host/src/deploy/artifact-host.test.ts) plans each solution without deploying it, under the describe block `skill task: deploy-artifact-host`, and lists the pages that an Access application covers.

- Expected: `SIGN_IN_SOLUTIONS.correct` covers `pages.example.com/login` only.
- The mistake the skill warns about: `SIGN_IN_SOLUTIONS.coversTheWholeHost` passes the audience of its own application, and the check finds that it covers `pages.example.com`.
