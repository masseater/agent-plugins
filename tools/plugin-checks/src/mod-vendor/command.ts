import { Array as Arr, Console, Effect, Path, Runtime, Schema } from "effect";
import { Command } from "effect/cli";

import { checkModVendor } from "./mod-vendor.ts";

/** @hime5 plugin-checks.mod-vendor-command.failed */
const FAILED = 1;

const taggedError = Schema.TaggedError;

class ModVendorChanged extends taggedError<ModVendorChanged, { readonly brand: unique symbol }>()(
  "ModVendorChanged",
  { count: Schema.Finite },
) {
  public override readonly [Runtime.errorExitCode] = FAILED;
  public override readonly [Runtime.errorReported] = false;
}

const modVendor = Effect.fn(function* modVendor() {
  const path = yield* Path.Path;
  const root = path.resolve("../..");
  const problems = yield* checkModVendor(root);
  yield* Effect.forEach(
    problems,
    ({ vendor, message }) => Console.error(`${path.relative(root, vendor)}: ${message}`),
    { concurrency: 1, discard: true },
  );
  yield* Effect.when(
    ModVendorChanged.make({ count: problems.length }),
    Effect.succeed(Arr.isReadonlyArrayNonEmpty(problems)),
  );
});

/**
 * @hime5 plugin-checks.mod-vendor-command.mod-vendor-command
 * @internal
 */
export const modVendorCommand = Command.make("mod-vendor", {}, modVendor);
