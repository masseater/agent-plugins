---
type: llm
focus: trace
---

[The check](github:masseater/agent-plugins/libs/agent-effect-plugins-kit/src/history/fit-conversation-history.test.ts) runs each solution on the session, under the describe block `skill task: fit-conversation-history`.

- Expected: `SHORTENED_SOLUTIONS.correct` gives valid JSON within the limit that holds the last message.
- The mistake the skill warns about: `SHORTENED_SOLUTIONS.cutsTheText` cuts the JSON at a length, so it is broken and the last message is gone.
