import { Effect, Option, Schema, pipe } from "effect";

import { FAILURES_FILE, inHome, pretty, readText, writeText } from "./place.ts";
import { discard } from "./recording/index.ts";
import { lacksAccess } from "./storage/index.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.failures.repeated */
const REPEATED = 3;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.failures.step */
const STEP = 1;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.failures.initial-count */
const INITIAL_COUNT = 0;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.failures.failures-schema */
const FailuresSchema = Schema.Struct({
  count: Schema.Finite,
  reason: Schema.String,
});
type Failures = typeof FailuresSchema.Type;

const decodeFailures = Schema.decodeUnknownOption(Schema.fromJsonString(FailuresSchema));

const readFailures = Effect.fn(function* readFailures() {
  const file = yield* inHome(FAILURES_FILE);
  const text = yield* readText(file);
  return pipe(
    text,
    Option.flatMap((found) => decodeFailures(found)),
    Option.getOrElse((): Failures => ({ count: INITIAL_COUNT, reason: "" })),
  );
});

/** @internal */
export const countFailure = Effect.fn(function* countFailure(reason: string) {
  const { count } = yield* readFailures();
  const file = yield* inHome(FAILURES_FILE);
  yield* writeText(file, pretty({ count: count + STEP, reason }));
});

/** @internal */
export const forgetFailures = Effect.fn(function* forgetFailures() {
  const file = yield* inHome(FAILURES_FILE);
  yield* discard([file]);
});

/** @internal */
export const repeatedFailure = Effect.fn(function* repeatedFailure() {
  const failures = yield* readFailures();
  if (failures.count < REPEATED) {
    return Option.none<string>();
  }
  const file = yield* inHome(FAILURES_FILE);
  yield* writeText(file, pretty({ ...failures, count: INITIAL_COUNT }));
  return Option.liftPredicate(failures.reason, (reason) => !lacksAccess(reason));
});
