import { isBuiltin } from "node:module";

import { Array as Arr, Effect, Option, Record as Rec, String as Str, pipe } from "effect";
import { rolldown } from "rolldown";
import type { OutputAsset, OutputChunk } from "rolldown";
import { parseSync } from "rolldown/utils";

import { bundleErrorDetail } from "#/bundle-error.ts";

import type { BundledPlugin } from "./bundled-hooks.ts";

const isChunk = (output: OutputAsset | OutputChunk): output is OutputChunk =>
  output.type === "chunk";

const missingFrom = (chunks: readonly OutputChunk[]): Option.Option<string> =>
  pipe(
    chunks,
    Arr.flatMap(({ fileName, code }) => parseSync(fileName, code).module.staticImports),
    Arr.map(({ moduleRequest }) => moduleRequest.value),
    Arr.findFirst((specifier) => !Str.startsWith(".")(specifier) && !isBuiltin(specifier)),
  );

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
  const chunks = Arr.filter(output, isChunk);
  yield* pipe(
    missingFrom(chunks),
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
