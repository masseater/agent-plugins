import { expect, test } from "claude-code/testing";

import { applyDecisions } from "./compaction-apply.js";
import { batchCalls, decideCall } from "./compaction-options.js";
import type { CallAnswer, CallDecision } from "./compaction-options.js";
import { call, result, transcript } from "./compaction.test.kit.js";
import type { Message, ToolCall } from "./message.js";
import { finishedCalls } from "./vendor/_r_masseater/agent-effect-plugins-kit/history.js";
import { Array as Arr, Effect, Option, String as Str, pipe } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.no-score */
const NO_SCORE = 0;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.no-preserved */
const NO_PRESERVED = 0;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.oldest-call */
const OLDEST_CALL = 0;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.opening-message */
const OPENING_MESSAGE = 0;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.no-head */
const NO_HEAD = 0;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.start-offset */
const START_OFFSET = 0;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.call-number-base */
const CALL_NUMBER_BASE = 1;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.call-offset */
const CALL_OFFSET = 1;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.sole-count */
const SOLE_COUNT = 1;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.middle-call */
const MIDDLE_CALL = 1;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.truncated-call */
const TRUNCATED_CALL = 1;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.messages-per-call */
const MESSAGES_PER_CALL = 2;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.result-offset */
const RESULT_OFFSET = 2;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.newest-call */
const NEWEST_CALL = 2;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.long-call */
const LONG_CALL = 2;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.dropped-messages */
const DROPPED_MESSAGES = 2;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.kept-call */
const KEPT_CALL = 2;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.long-result */
const LONG_RESULT = 2;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.long-result-message */
const LONG_RESULT_MESSAGE = 3;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.kept-result */
const KEPT_RESULT = 3;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.repeated-call */
const REPEATED_CALL = 4;

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.closing-kept */
const CLOSING_KEPT = 4;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.repeated-result */
const REPEATED_RESULT = 5;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.calls */
const CALLS = 10;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.result-chars */
const RESULT_CHARS = 100;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.request-tokens */
const REQUEST_TOKENS = 30_000;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.roomy-state */
const ROOMY_STATE = 1000;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.crowded-state */
const CROWDED_STATE = 29_600;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.full-state */
const FULL_STATE = 29_990;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.threshold */
const THRESHOLD = 0.5;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.high */
const HIGH = 0.9;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.medium */
const MEDIUM = 0.7;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.low */
const LOW = 0.2;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.lower */
const LOWER = 0.1;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.head */
const HEAD = 300;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.small-head */
const SMALL_HEAD = 50;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.long */
const LONG = 2000;
/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.short */
const SHORT = 100;

const run = <Value, Failure>(effect: Effect.Effect<Value, Failure>): Promise<Value> =>
  Effect.runPromise(effect);

const CALL_LIST: readonly ToolCall[] = Arr.makeBy(CALLS, (index) => ({
  id: `t${String(index + CALL_NUMBER_BASE)}`,
  tool_use_id: `tool-${String(index + CALL_NUMBER_BASE)}`,
  tool: "Read",
  input: {},
  callIndex: index * MESSAGES_PER_CALL + CALL_OFFSET,
  resultIndex: index * MESSAGES_PER_CALL + RESULT_OFFSET,
  resultChars: RESULT_CHARS,
  isError: false,
  pinned: false,
}));

const ids = (calls: readonly ToolCall[]): readonly string[] =>
  pipe(
    calls,
    Arr.map((found) => found.id),
  );

test("all questions go in one request when they fit", () =>
  run(
    Effect.gen(function* oneRequest() {
      const batches = yield* batchCalls(CALL_LIST, ROOMY_STATE, REQUEST_TOKENS);

      expect(batches.length).toBe(SOLE_COUNT);
    }),
  ));

test("questions split across requests when the state leaves little room", () =>
  run(
    Effect.gen(function* split() {
      const batches = yield* batchCalls(CALL_LIST, CROWDED_STATE, REQUEST_TOKENS);

      expect([batches.length > SOLE_COUNT, ids(Arr.flatten(batches))]).toEqual([
        true,
        ids(CALL_LIST),
      ]);
    }),
  ));

test("batching fails when one question cannot fit", () =>
  run(
    Effect.gen(function* noRoom() {
      const failure = yield* Effect.flip(batchCalls(CALL_LIST, FULL_STATE, REQUEST_TOKENS));

      expect(Str.includes("no room")(failure.reason)).toBe(true);
    }),
  ));

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.unpinned */
const UNPINNED = { id: "t1", tool: "Read", pinned: false };

test("the keep probabilities decide to keep, drop the result or drop the call", () => {
  expect([
    decideCall(UNPINNED, { keepCall: HIGH, keepResult: MEDIUM }, THRESHOLD).action,
    decideCall(UNPINNED, { keepCall: HIGH, keepResult: LOW }, THRESHOLD).action,
    decideCall(UNPINNED, { keepCall: LOWER, keepResult: LOW }, THRESHOLD).action,
  ]).toEqual(["keep", "drop_result", "drop_call"]);
  expect(
    decideCall(
      { ...UNPINNED, pinned: true },
      { keepCall: NO_SCORE, keepResult: NO_SCORE },
      THRESHOLD,
    ),
  ).toMatchObject({
    action: "keep",
    reason: "pinned",
  });
});

const withSecondRead = (text: string): readonly Message[] => {
  const read = call("tool-2", { tool: "Read", input: { file_path: "src/b.ts" }, text });
  const returned = result("tool-2", text);
  return pipe(
    transcript(),
    Arr.replace(REPEATED_CALL, read),
    Option.flatMap(Arr.replace(REPEATED_RESULT, returned)),
    Option.getOrElse(transcript),
  );
};

const labelOf = (found: Message): string => {
  const used = pipe(
    Arr.head(found.toolUses),
    Option.map((tool) => tool.tool_use_id),
  );
  const returned = pipe(
    Arr.head(found.toolResults ?? []),
    Option.map((tool) => tool.tool_use_id),
  );
  return (
    found.text ||
    pipe(
      used,
      Option.orElse(() => returned),
      Option.getOrElse(() => ""),
    )
  );
};

const callText = (found: Option.Option<Message>): string =>
  pipe(
    found,
    Option.flatMap((value) => Arr.head(value.toolUses)),
    Option.flatMap((tool) => Option.fromUndefinedOr(tool.text)),
    Option.getOrElse(() => ""),
  );

const resultText = (found: Option.Option<Message>): string =>
  pipe(
    found,
    Option.flatMap((value) => Arr.head(value.toolResults ?? [])),
    Option.map((tool) => tool.text),
    Option.getOrElse(() => ""),
  );

const itemAt = (messages: readonly Message[], index: number): Option.Option<Message> =>
  pipe(messages, Arr.get(index));

const messageAt = (messages: readonly Message[], index: number): Message | null =>
  Option.getOrNull(itemAt(messages, index));

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.decided */
interface Decided {
  readonly calls: readonly ToolCall[];
  readonly decisions: readonly CallDecision[];
}

const decideAt = (
  calls: readonly ToolCall[],
  index: number,
  answer: CallAnswer,
): Option.Option<CallDecision> =>
  pipe(
    calls,
    Arr.get(index),
    Option.map((found) => decideCall(found, answer, THRESHOLD)),
  );

const decisionsFor = (messages: readonly Message[]): Decided => {
  const calls = finishedCalls(messages, NO_PRESERVED);
  const decisions = Arr.getSomes([
    decideAt(calls, OLDEST_CALL, { keepCall: LOWER, keepResult: LOWER }),
    decideAt(calls, MIDDLE_CALL, { keepCall: HIGH, keepResult: LOWER }),
    decideAt(calls, NEWEST_CALL, { keepCall: HIGH, keepResult: HIGH }),
  ]);
  return { calls, decisions };
};

/** @hime5 cc-jev-pruner.hooks-compaction-decide-test.truncated */
const TRUNCATED = new RegExp(
  `^${Str.repeat(HEAD)("x")}\\n\\[fast-jev-compaction truncated 1700 chars`,
  "u",
);

test("dropped calls are removed and dropped results truncated", () => {
  const messages = withSecondRead(Str.repeat(LONG)("x"));
  const { calls, decisions } = decisionsFor(messages);
  const kept = applyDecisions(messages, { decisions, calls, headChars: HEAD });
  const at = (index: number): Option.Option<Message> => itemAt(kept, index);

  expect(
    pipe(
      kept,
      Arr.map((found) => labelOf(found)),
    ),
  ).toEqual([
    "Never edit anything under src/generated. Fix the failing test.",
    "a.ts looks fine; checking b.ts",
    "tool-2",
    "tool-2",
    "tool-3",
    "tool-3",
    "The failure is in b.test.ts; fixing now.",
    "go ahead",
  ]);

  const truncatedCall = callText(at(LONG_CALL));
  const truncatedResult = resultText(at(LONG_RESULT_MESSAGE));
  const failure = resultText(at(REPEATED_RESULT));

  expect([
    messageAt(kept, OPENING_MESSAGE) === messageAt(messages, OPENING_MESSAGE),
    TRUNCATED.test(truncatedCall),
    TRUNCATED.test(truncatedResult),
    messageAt(kept, CLOSING_KEPT) === messageAt(messages, CLOSING_KEPT + DROPPED_MESSAGES),
    Str.includes("expected 2 to be 3")(failure),
  ]).toEqual([true, true, true, true, true]);
});

test("short dropped results stay as they are", () => {
  const messages = withSecondRead(Str.repeat(SHORT)("y"));
  const { calls, decisions } = decisionsFor(messages);
  const kept = applyDecisions(messages, { decisions, calls, headChars: HEAD });

  expect([
    messageAt(kept, KEPT_CALL) === messageAt(messages, REPEATED_CALL),
    messageAt(kept, KEPT_RESULT) === messageAt(messages, REPEATED_RESULT),
  ]).toEqual([true, true]);
});

const note = (chars: number): string =>
  `[fast-jev-compaction truncated ${String(chars)} chars of this tool result; re-run the tool if needed]`;

test("the truncation head follows truncateHeadChars, including zero", () => {
  const messages = transcript();
  const calls = finishedCalls(messages, NO_PRESERVED);
  const decisions = Arr.getSomes([
    decideAt(calls, OLDEST_CALL, { keepCall: HIGH, keepResult: LOWER }),
  ]);
  const original = resultText(itemAt(messages, LONG_RESULT));
  const total = Str.length(original);
  const kept = applyDecisions(messages, { decisions, calls, headChars: SMALL_HEAD });
  const noHead = applyDecisions(messages, { decisions, calls, headChars: NO_HEAD });

  expect([
    resultText(itemAt(kept, LONG_RESULT)),
    callText(itemAt(kept, TRUNCATED_CALL)) === resultText(itemAt(kept, LONG_RESULT)),
    resultText(itemAt(noHead, LONG_RESULT)),
  ]).toEqual([
    `${Str.slice(START_OFFSET, SMALL_HEAD)(original)}\n${note(total - SMALL_HEAD)}`,
    true,
    note(total),
  ]);
});
