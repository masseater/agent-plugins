import { expect, test } from "claude-code/testing";

import { reductionRatio } from "./compaction-apply.js";
import { fitState } from "./compaction-state.js";
import { compact } from "./compaction.js";
import { FIT, fakeJev, message, transcript } from "./compaction.test.kit.js";
import type { Seen } from "./compaction.test.kit.js";
import { answersOf } from "./jev.js";
import { runTest } from "./jev.test.kit.js";
import { jsonText } from "./request.js";
import { Array as Arr, Effect, Ref, String as Str, pipe } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-compaction-run-test.empty-size */
const EMPTY_SIZE = 0;

/** @hime5 cc-jev-pruner.hooks-compaction-run-test.initial-count */
const INITIAL_COUNT = 0;

/** @hime5 cc-jev-pruner.hooks-compaction-run-test.absent-amount */
const ABSENT_AMOUNT = 0;
/** @hime5 cc-jev-pruner.hooks-compaction-run-test.preserved-messages */
const PRESERVED_MESSAGES = 1;

/** @hime5 cc-jev-pruner.hooks-compaction-run-test.sole-count */
const SOLE_COUNT = 1;

/** @hime5 cc-jev-pruner.hooks-compaction-run-test.unit-amount */
const UNIT_AMOUNT = 1;
/** @hime5 cc-jev-pruner.hooks-compaction-run-test.ok */
const OK = 200;
/** @hime5 cc-jev-pruner.hooks-compaction-run-test.server-error */
const SERVER_ERROR = 500;
/** @hime5 cc-jev-pruner.hooks-compaction-run-test.keep */
const KEEP = 0.9;
/** @hime5 cc-jev-pruner.hooks-compaction-run-test.drop */
const DROP = 0.1;
/** @hime5 cc-jev-pruner.hooks-compaction-run-test.keep-all */
const KEEP_ALL = 0.95;
/** @hime5 cc-jev-pruner.hooks-compaction-run-test.unsure-score */
const UNSURE_SCORE = 0.5;
/** @hime5 cc-jev-pruner.hooks-compaction-run-test.room */
const ROOM = 150;
/** @hime5 cc-jev-pruner.hooks-compaction-run-test.dropped */
const DROPPED = 3;

const questionsOf = (seen: readonly Seen[]): readonly string[] =>
  pipe(
    seen,
    Arr.flatMap((found) => found.questions),
    Arr.sortWith((id) => id, Str.Order),
  );

const callsKept = (name: string): number => {
  if (Str.startsWith("call_")(name)) {
    return KEEP;
  }
  return DROP;
};

test("every batch carries the full state and the answers merge", () =>
  runTest(
    Effect.gen(function* batched() {
      const seen = yield* Ref.make<readonly Seen[]>([]);
      const messages = transcript();
      const fitted = yield* fitState(messages, {
        ...FIT,
        goal: "",
        preserveRecentMessages: PRESERVED_MESSAGES,
      });
      const output = yield* compact(messages, fakeJev(callsKept, seen), {
        preserveRecentMessages: PRESERVED_MESSAGES,
        maxRequestTokens: fitted.tokens + ROOM,
      });
      const requests = yield* Ref.get(seen);
      const states = new Set(
        pipe(
          requests,
          Arr.map((found) => jsonText(found.state)),
        ),
      );

      expect([
        output.stats.requests,
        requests.length > SOLE_COUNT,
        questionsOf(requests),
        states.size,
        pipe(
          output.decisions,
          Arr.map((decision) => decision.action),
        ),
        output.messages.length,
        reductionRatio(output.stats) > EMPTY_SIZE,
      ]).toEqual([
        requests.length,
        true,
        ["call_t1", "call_t2", "call_t3", "result_t1", "result_t2", "result_t3"],
        UNIT_AMOUNT,
        ["drop_result", "drop_result", "drop_result"],
        messages.length,
        true,
      ]);
      expect(output.stats).toMatchObject({
        resultsDropped: DROPPED,
        kept: INITIAL_COUNT,
        callsDropped: INITIAL_COUNT,
        pinned: INITIAL_COUNT,
      });
    }),
  ));

test("nothing is asked when no tool call is a candidate", () =>
  runTest(
    Effect.gen(function* noCandidates() {
      const seen = yield* Ref.make<readonly Seen[]>([]);
      const messages = [message("user", "hello"), message("assistant", "hi")];
      const output = yield* compact(
        messages,
        fakeJev(() => ABSENT_AMOUNT, seen),
        {},
      );
      const requests = yield* Ref.get(seen);

      expect([requests.length, output.messages]).toEqual([ABSENT_AMOUNT, messages]);
      expect(output.stats).toMatchObject({
        requests: INITIAL_COUNT,
        stateStage: "",
        calls: INITIAL_COUNT,
      });
    }),
  ));

test("the reduction is zero when Jev keeps everything", () =>
  runTest(
    Effect.gen(function* keepAll() {
      const seen = yield* Ref.make<readonly Seen[]>([]);
      const output = yield* compact(
        transcript(),
        fakeJev(() => KEEP_ALL, seen),
        { preserveRecentMessages: PRESERVED_MESSAGES },
      );

      expect([
        pipe(
          output.decisions,
          Arr.every((decision) => decision.action === "keep"),
        ),
        reductionRatio(output.stats),
      ]).toEqual([true, ABSENT_AMOUNT]);
    }),
  ));

const broken = (): ReturnType<typeof answersOf> =>
  Effect.succeed({ call_t1: { noul: UNSURE_SCORE } });

test("incomplete answers fail the compaction", () =>
  runTest(
    Effect.gen(function* incomplete() {
      const failure = yield* Effect.flip(
        compact(transcript(), broken, { preserveRecentMessages: PRESERVED_MESSAGES }),
      );

      expect(Str.includes("Invalid Jev answer")(failure.reason)).toBe(true);
    }),
  ));

test("failed and malformed Jev responses are rejected", () =>
  runTest(
    Effect.gen(function* responses() {
      const failed = yield* Effect.flip(answersOf(SERVER_ERROR, false, "boom"));
      const notJson = yield* Effect.flip(answersOf(OK, true, "not json"));
      const empty = yield* Effect.flip(answersOf(OK, true, "{}"));
      const answers = yield* answersOf(OK, true, '{"result":{"answers":{}}}');

      expect([
        Str.includes("500")(failed.reason),
        Str.includes("missing answers")(notJson.reason),
        Str.includes("missing answers")(empty.reason),
        answers,
      ]).toEqual([true, true, true, {}]);
    }),
  ));
