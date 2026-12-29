import { Array as Arr, Console, Effect, Path, Runtime, Schema } from "effect";
import { Command } from "effect/cli";

import { checkHookBundle } from "./hook-bundle.ts";

/** @hime5 plugin-checks.hook-bundle-command.failed */
const FAILED = 1;

const taggedError = Schema.TaggedError;

class HookBundleChanged extends taggedError<HookBundleChanged, { readonly brand: unique symbol }>()(
  "HookBundleChanged",
  { count: Schema.Finite },
) {
  public override readonly [Runtime.errorExitCode] = FAILED;
  public override readonly [Runtime.errorReported] = false;
}

const hookBundle = Effect.fn(function* hookBundle() {
  const path = yield* Path.Path;
  const root = path.resolve("../..");
  const problems = yield* checkHookBundle(root);
  yield* Effect.forEach(
    problems,
    ({ directory, message }) => Console.error(`${path.relative(root, directory)}: ${message}`),
    { concurrency: 1, discard: true },
  );
  yield* Effect.when(
    HookBundleChanged.make({ count: problems.length }),
    Effect.succeed(Arr.isReadonlyArrayNonEmpty(problems)),
  );
});

/**
 * @hime5 plugin-checks.hook-bundle-command.hook-bundle-command
 * @internal
 */
export const hookBundleCommand = Command.make("hook-bundle", {}, hookBundle);
