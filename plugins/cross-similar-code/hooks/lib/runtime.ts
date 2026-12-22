import { run } from "@r_masseater/node-repo/process";
import { Effect } from "effect";
import type { ChildProcessSpawner } from "effect/process";

/** @hime5 cross-similar-code.hooks-lib-runtime.ready-line */
const READY_LINE = /^\s*Ready:\s*yes\s*$/mu;

/** @hime5 cross-similar-code.hooks-lib-runtime.fallow-bin */
const FALLOW_BIN = `${import.meta.dirname}/../../node_modules/.bin/fallow`;

export const lacksModel = (status: string): boolean => !READY_LINE.test(status);

const needsSetup = (
  bin: string,
): Effect.Effect<boolean, never, ChildProcessSpawner.ChildProcessSpawner> =>
  run(bin, ["similar-code", "status"]).pipe(
    Effect.map(lacksModel),
    Effect.orElseSucceed(() => true),
  );

/** @internal */
export const ensureRuntime = Effect.fn(function* ensureRuntime() {
  yield* Effect.when(
    run(FALLOW_BIN, ["similar-code", "setup", "--local", "--yes"]),
    needsSetup(FALLOW_BIN),
  );
  return FALLOW_BIN;
});
