# Shorten a session for a small model

## Task

Write `shortened(messages, maxTokens)` for a hook. It returns the JSON of the conversation that another model reads, within `maxTokens`.

## Fixture

A session of long messages, created by the check. The last message holds the request that matters.

## Check

[The check](../../../src/history/fit-conversation-history.test.ts) runs each solution on the session, under the describe block `skill task: fit-conversation-history`.

- Expected: `SHORTENED_SOLUTIONS.correct` gives valid JSON within the limit that holds the last message.
- The mistake the skill warns about: `SHORTENED_SOLUTIONS.cutsTheText` cuts the JSON at a length, so it is broken and the last message is gone.
