import { Effect, Option, Record as Rec, Ref, Semaphore, pipe } from "effect";
import { Digest } from "effect/crypto";

import { choose, jsonText } from "#hooks/index.ts";
import type { Tally } from "#jevgrep/types.ts";

import type { EvaluationFailed } from "./evaluation-failed.ts";
import { MAX_CONCURRENT, attempts, guarded } from "./evaluator-attempts.ts";
import type { EvaluatorConfig, State } from "./evaluator-attempts.ts";
import { validCached } from "./provider-reply.ts";
import type { Answers } from "./provider-reply.ts";
import type { EvaluationRequest } from "./requests.ts";

/** @hime5 cc-jev-pruner.jevgrep-evaluator.initial-count */
const INITIAL_COUNT = 0;
/** @hime5 cc-jev-pruner.jevgrep-evaluator.step */
const STEP = 1;

/** @hime5 cc-jev-pruner.jevgrep-evaluator.sole-count */
const SOLE_COUNT = 1;

/** @hime5 cc-jev-pruner.jevgrep-evaluator.unit-amount */
const UNIT_AMOUNT = 1;
/** @hime5 cc-jev-pruner.jevgrep-evaluator.repeated-attempts */
const REPEATED_ATTEMPTS = 2;
/** @hime5 cc-jev-pruner.jevgrep-evaluator.cache-schema */
const CACHE_SCHEMA = 1;

/** @hime5 cc-jev-pruner.jevgrep-evaluator.evaluator */
export interface Evaluator {
  readonly evaluate: (
    request: EvaluationRequest,
    navigation: boolean,
  ) => Effect.Effect<Answers, EvaluationFailed>;
  readonly requests: Effect.Effect<number>;
  readonly cacheHits: Effect.Effect<number>;
  readonly cacheIssues: Effect.Effect<readonly Tally[]>;
}

const cacheKey = Effect.fn(function* cacheKey(config: EvaluatorConfig, request: EvaluationRequest) {
  const digest = yield* Digest.Digest;
  const namespace = {
    model: config.backend.model,
    provider: "workers-ai",
    endpoint: config.backend.url,
    protocol: "systemone-noul-1",
    policyVersion: config.policyVersion,
    parserVersion: "tree-sitter-0.27.2-python-0.25.0-go-0.25.0-rust-0.24.0-ts-7",
    promptVersion: "unit-locators-1",
  };
  const text = jsonText([CACHE_SCHEMA, namespace, request]);
  return yield* digest.digestHex(Digest.sha256, new TextEncoder().encode(text));
});

const cachedAnswers = Effect.fn(function* cachedAnswers(
  state: State,
  key: Option.Option<string>,
  ids: readonly string[],
) {
  const cached = yield* Option.match(key, {
    onNone: () => Effect.succeed(Option.none<Answers>()),
    onSome: state.config.cache.get,
  });
  const valid = pipe(
    cached,
    Option.filter((answers) => validCached(answers, ids)),
  );
  yield* choose(
    Option.isSome(valid),
    Ref.update(state.hits, (count) => count + STEP),
    Effect.void,
  );
  return valid;
});

const evaluated = Effect.fn(function* evaluated(
  state: State,
  request: EvaluationRequest,
  navigation: boolean,
) {
  yield* guarded(state);
  const ids = Rec.keys(request.questions);
  const key = yield* cacheKey(state.config, request).pipe(Effect.option);
  const cached = yield* cachedAnswers(state, key, ids);
  if (Option.isSome(cached)) {
    return cached.value;
  }
  const multiple = ids.length > SOLE_COUNT;
  const answers = yield* attempts(state, request, {
    navigation,
    multiple,
    limit: choose(navigation && multiple, UNIT_AMOUNT, REPEATED_ATTEMPTS),
  });
  yield* Option.match(key, {
    onNone: () => Effect.void,
    onSome: (found) => state.config.cache.put(found, answers),
  });
  return answers;
});

/** @internal */
export const makeEvaluator = Effect.fn(function* makeEvaluator(config: EvaluatorConfig) {
  const context = yield* Effect.context<Digest.Digest>();
  const state: State = {
    config,
    requests: yield* Ref.make(INITIAL_COUNT),
    hits: yield* Ref.make(INITIAL_COUNT),
    cooldownUntil: yield* Ref.make(INITIAL_COUNT),
    authenticationFailed: yield* Ref.make(false),
    semaphore: yield* Semaphore.make(MAX_CONCURRENT),
  };
  return {
    evaluate: (
      request: EvaluationRequest,
      navigation: boolean,
    ): Effect.Effect<Answers, EvaluationFailed> =>
      Effect.provideContext(evaluated(state, request, navigation), context),
    requests: Ref.get(state.requests),
    cacheHits: Ref.get(state.hits),
    cacheIssues: config.cache.issues,
  } satisfies Evaluator;
});
