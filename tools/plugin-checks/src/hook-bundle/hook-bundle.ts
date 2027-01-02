import { Array as Arr, Effect, pipe } from "effect";

import { syncDirectory } from "#/generated-directory.ts";

import { bundledPlugins } from "./bundled-hooks.ts";
import type { BundledPlugin } from "./bundled-hooks.ts";
import { hookFiles } from "./hook-build.ts";

/** @hime5 plugin-checks.hook-bundle-hook-bundle.concurrency */
const CONCURRENCY = 2;
/** @hime5 plugin-checks.hook-bundle-hook-bundle.rewritten */
const REWRITTEN =
  "A hook whose command starts a file in hooks/generated/ runs without installed packages, so this check bundles it with everything it imports. It rewrote the directory; commit the result.";

/**
 * @hime5 plugin-checks.hook-bundle-hook-bundle.bundle-problem
 * @internal
 */
export interface BundleProblem {
  readonly directory: string;
  readonly message: string;
}

const checkPlugin = Effect.fn(function* checkPlugin(bundled: BundledPlugin) {
  const { directory } = bundled;
  const rewritten = yield* hookFiles(bundled).pipe(
    Effect.flatMap((files) => syncDirectory(directory, files)),
    Effect.map((changed): readonly string[] => Arr.filter([REWRITTEN], () => changed)),
    Effect.catch((error) => Effect.succeed([`The hooks could not be bundled. ${String(error)}`])),
  );
  return pipe(
    rewritten,
    Arr.map((message): BundleProblem => ({ directory, message })),
  );
});

/** @internal */
export const checkHookBundle = Effect.fn(function* checkHookBundle(root: string) {
  const plugins = yield* bundledPlugins(root);
  const found = yield* Effect.forEach(plugins, checkPlugin, { concurrency: CONCURRENCY });
  return Arr.flatten(found);
});
