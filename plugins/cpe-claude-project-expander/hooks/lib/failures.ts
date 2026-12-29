import { Effect, Option, Schema, pipe } from "effect";

import { lacksAccess } from "./git.ts";
import { discard } from "./outbox.ts";
import { FAILURES_FILE, inHome, readText, writeText } from "./place.ts";
import { pretty } from "./state.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.failures.repeated */
const REPEATED = 3;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.failures.one */
const ONE = 1;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.failures.none */
const NONE = 0;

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
    Option.getOrElse((): Failures => ({ count: NONE, reason: "" })),
  );
});

/** @internal */
export const countFailure = Effect.fn(function* countFailure(reason: string) {
  const { count } = yield* readFailures();
  const file = yield* inHome(FAILURES_FILE);
  yield* writeText(file, pretty({ count: count + ONE, reason }));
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
  yield* writeText(file, pretty({ ...failures, count: NONE }));
  return Option.liftPredicate(failures.reason, (reason) => !lacksAccess(reason));
});
