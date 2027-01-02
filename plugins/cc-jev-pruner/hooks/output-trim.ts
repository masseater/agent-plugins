import type { Engine } from "./engine.js";
import type { Ask, JevFailed } from "./jev.js";
import { assemble } from "./output-assemble.js";
import { answeredBy, planned, shrinkingOf, unscoredFits } from "./output-plan.js";
import type { Attempt, Planned, TrimFailure } from "./output-plan.js";
import { prepare } from "./output-prepare.js";
import type { Prepared } from "./output-prepare.js";
import { limitedAsk, scoredOf } from "./output-scores.js";
import { untrimmed } from "./output-types.js";
import type { TrimInput, TrimOptions, TrimResult } from "./output-types.js";
import { Array as Arr, Effect, Ref, Result, String as Str, pipe } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-output-trim.min-retry-state-tokens */
const MIN_RETRY_STATE_TOKENS = 2000;
/** @hime5 cc-jev-pruner.hooks-output-trim.retries */
const RETRIES = 2;
/** @hime5 cc-jev-pruner.hooks-output-trim.halving */
const HALVING = 2;
/** @hime5 cc-jev-pruner.hooks-output-trim.lower-bound */
const LOWER_BOUND = 0;

/** @hime5 cc-jev-pruner.hooks-output-trim.empty-size */
const EMPTY_SIZE = 0;
/** @hime5 cc-jev-pruner.hooks-output-trim.step */
const STEP = 1;

/** @hime5 cc-jev-pruner.hooks-output-trim.adjacent-offset */
const ADJACENT_OFFSET = 1;

const assembled = Effect.fn(function* assembled(
  attempt: Attempt,
  prepared: Prepared,
  plan: Planned,
) {
  const { input, options, budget } = attempt;
  const ask = limitedAsk(attempt.ask, budget);
  const answered = yield* answeredBy(ask, plan.requests);
  const scored = yield* scoredOf(prepared.chunks, plan.requests, answered);
  const shrinking = shrinkingOf(options, prepared, { histories: plan.histories, ask });
  const maxChars = Math.max(LOWER_BOUND, options.maxChars);
  return yield* assemble({
    input,
    chunks: prepared.chunks,
    ...scored,
    maxChars,
    shrinking,
    budget,
  });
});

const scoreAndAssemble = Effect.fn(function* scoreAndAssemble(
  attempt: Attempt,
  prepared: Prepared,
) {
  const plan = yield* planned(attempt, prepared);
  const keep = { output: attempt.input.output, chunks: prepared.chunks.length, scores: [] };
  if (Arr.isReadonlyArrayEmpty(plan.requests)) {
    return untrimmed("no_scoring_capacity", keep);
  }
  if (!unscoredFits(attempt, prepared, plan.requests)) {
    return untrimmed("budget_unfit", keep);
  }
  return yield* assembled(attempt, prepared, plan);
});

const retryable = (failure: JevFailed, attempt: Attempt, remaining: number): boolean =>
  Str.includes("max_tokens_exceeded")(failure.reason) &&
  attempt.options.maxStateTokens >= MIN_RETRY_STATE_TOKENS &&
  remaining > EMPTY_SIZE;

const trimAttempt = (
  attempt: Attempt,
  retries: number,
): Effect.Effect<TrimResult, TrimFailure, Engine> => {
  const prepared = prepare(attempt.input, attempt.options);
  if (Result.isFailure(prepared)) {
    return Effect.succeed(prepared.failure);
  }
  const retry = (
    error: JevFailed,
    remaining: number,
  ): Effect.Effect<TrimResult, TrimFailure, Engine> => {
    if (retries === EMPTY_SIZE || !retryable(error, attempt, remaining)) {
      return Effect.fail(error);
    }
    const maxStateTokens = Math.floor(attempt.options.maxStateTokens / HALVING);
    return trimAttempt(
      { ...attempt, options: { ...attempt.options, maxStateTokens } },
      retries - STEP,
    );
  };
  return pipe(
    scoreAndAssemble(attempt, prepared.success),
    Effect.catchTag("JevFailed", (failure) =>
      attempt.budget.pipe(
        Ref.get,
        Effect.flatMap((remaining) => retry(failure, remaining)),
      ),
    ),
  );
};

export const trimOutput = Effect.fn(function* trimOutput(
  input: TrimInput,
  ask: Ask,
  options: TrimOptions,
) {
  const budget = yield* Ref.make(
    ADJACENT_OFFSET + Math.max(LOWER_BOUND, Math.floor(options.maxScoringRequests)),
  );
  return yield* trimAttempt({ input, options, ask, budget }, RETRIES);
});
