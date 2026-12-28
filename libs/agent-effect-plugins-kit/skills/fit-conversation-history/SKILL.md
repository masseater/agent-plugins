---
name: fit-conversation-history
description: Use when a Claude Code or Antigravity hook or mod sends the conversation of a session to a model with a small context, such as a hook that has another model judge whether the task is done or a mod that decides what to compact, and the messages, tool inputs and tool results must be shortened to a token limit. Covers fitHistory, finishedCalls and estimateTokens from @r_masseater/agent-effect-plugins-kit/history.
---

# fit-conversation-history

`fitHistory` replaces every tool result with a note of its length and shortens the rest only as far as `maxTokens` needs: tool inputs first, then long texts, then old messages and old calls. The first message and the `recent` last ones come after all others.

## Setup

```sh
vp add @r_masseater/agent-effect-plugins-kit @r_masseater/agent-effect-plugins effect
```

```ts
import { fitHistory } from "@r_masseater/agent-effect-plugins-kit/history";
import { Effect } from "effect";

export const stateOf = (messages: Parameters<typeof fitHistory>[0]) =>
  fitHistory(messages, { maxTokens: 25_000, recent: 6 }).pipe(
    Effect.map(({ history }) => ({ goal: "Is the task finished?", history })),
  );
```

## Core Patterns

### Leave room for the question

Count the text around `history` with `estimateTokens` and take it off `maxTokens`.

### Ask about single tool calls

Name them by the `id` that `finishedCalls(messages, recent)` gives them, which is the one `history` shows. `pinned` marks the calls in the messages that are kept.

### Handle a conversation that does not fit

`fitHistory` fails with `HistoryTooLarge` when not even the shortest form fits. Skip the question then; do not cut the JSON yourself.

## Common Mistakes

### HIGH: Cutting the serialized conversation to a length

```ts
export const cut = (messages: readonly unknown[]): string =>
  JSON.stringify(messages).slice(0, 100_000);
```

The model gets broken JSON, and the newest messages, which decide the answer, are the ones that are gone. Use `fitHistory`.

## Completion

- `tokens` of the answer, plus `estimateTokens` of the text around it, is below the limit of the model.

## 出典

- [the stages](../../src/history/stages.ts) and [their tests](../../src/history/history.test.ts)
- [the task check](../../tests/skills/fit-conversation-history/task.md)
