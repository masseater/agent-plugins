import { isBuiltin } from "node:module";

import { Array as Arr, Effect, Option, Record as Rec, String as Str, pipe } from "effect";
import { rolldown } from "rolldown";
import type { OutputAsset, OutputChunk } from "rolldown";
import { parse } from "rolldown/utils";

import { bundleErrorDetail } from "#/bundle-error.ts";

import type { BundledPlugin } from "./bundled-hooks.ts";

/** @hime5 agent-plugins.hook-bundle-hook-build.concurrency */
const CONCURRENCY = 4;

const isChunk = (output: OutputAsset | OutputChunk): output is OutputChunk =>
  output.type === "chunk";

const importsOf = ({ fileName, code }: OutputChunk): Effect.Effect<readonly string[], string> =>
  Effect.tryPromise({ try: () => parse(fileName, code), catch: bundleErrorDetail }).pipe(
    Effect.map(({ module }) => module.staticImports),
    Effect.map(Arr.map(({ moduleRequest }) => moduleRequest.value)),
  );

const missingFrom = Effect.fn(function* missingFrom(chunks: readonly OutputChunk[]) {
  const imports = yield* Effect.forEach(chunks, importsOf, { concurrency: CONCURRENCY });
  return pipe(
    Arr.flatten(imports),
    Arr.findFirst((name) => !Str.startsWith(".")(name) && !isBuiltin(name)),
  );
});

/** @internal */
export const hookFiles = Effect.fn(function* hookFiles({ plugin, entries }: BundledPlugin) {
  if (Rec.isEmptyRecord(entries)) {
    return {};
  }
  const built = yield* Effect.tryPromise({
    try: () =>
      rolldown({
        input: entries,
        cwd: plugin,
        platform: "node",
        logLevel: "silent",
        experimental: { attachDebugInfo: "none" },
      }),
    catch: bundleErrorDetail,
  });
  const { output } = yield* Effect.tryPromise({
    try: () =>
      built.generate({
        format: "esm",
        entryFileNames: "[name].js",
        chunkFileNames: "[name].js",
        charset: "ascii",
        comments: false,
      }),
    catch: bundleErrorDetail,
  }).pipe(Effect.ensuring(Effect.promise(() => built.close())));
  const chunks = pipe(output, Arr.filter(isChunk));
  const missing = yield* missingFrom(chunks);
  yield* pipe(
    missing,
    Option.match({
      onNone: () => Effect.void,
      onSome: (name) => Effect.fail(`${name} is not installed, so it cannot be bundled.`),
    }),
  );
  return pipe(
    chunks,
    Arr.map(({ fileName, code }) => [fileName, code] as const),
    Rec.fromEntries,
  );
});
