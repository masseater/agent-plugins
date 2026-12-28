import { expect, test } from "claude-code/testing";

import { fitState } from "./compaction-state.js";
import { FIT, message, transcript } from "./compaction.test.kit.js";
import { jsonText } from "./index.js";
import { runTest } from "./output.test.kit.js";
import { estimateTokens } from "./vendor/_r_masseater/agent-effect-plugins-kit/history.js";
import { Effect, String as Str } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-compaction-state-test.tight */
const TIGHT = 400;
/** @hime5 cc-jev-pruner.hooks-compaction-state-test.no-room */
const NO_ROOM = 50;
/** @hime5 cc-jev-pruner.hooks-compaction-state-test.too-long */
const TOO_LONG = 2000;

test("the limit covers the context and the goal around the history", () =>
  runTest(
    Effect.gen(function* within() {
      const { state, tokens } = yield* fitState(transcript(), { ...FIT, maxStateTokens: TIGHT });

      expect(state.goal).toBe(FIT.goal);
      expect([tokens <= TIGHT, tokens >= estimateTokens(jsonText(state))]).toEqual([true, true]);
    }),
  ));

test("the goal defaults to the latest user prompts", () =>
  runTest(
    Effect.gen(function* goal() {
      const { state } = yield* fitState(transcript(), { ...FIT, goal: "" });

      expect(state.goal).toBe(
        "Never edit anything under src/generated. Fix the failing test.\ngo ahead",
      );
    }),
  ));

test("a history that cannot fit fails with its size", () =>
  runTest(
    Effect.gen(function* tooLarge() {
      const messages = [message("user", Str.repeat(TOO_LONG)("a")), message("assistant", "b")];
      const failure = yield* Effect.flip(fitState(messages, { ...FIT, maxStateTokens: NO_ROOM }));

      expect(Str.includes("too large")(failure.reason)).toBe(true);
    }),
  ));
