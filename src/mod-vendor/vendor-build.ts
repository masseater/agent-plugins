import { findPackageJSON } from "node:module";
import { stripVTControlCharacters } from "node:util";

import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  Predicate,
  Record as Rec,
  String as Str,
  pipe,
} from "effect";
import { rolldown } from "rolldown";
import type { OutputAsset, OutputChunk, PreRenderedChunk } from "rolldown";

import { entrySource } from "./vendor-imports.ts";
import { vendoredName } from "./vendor-paths.ts";
import { declarationFiles } from "./vendor-types.ts";

/** @hime5 agent-plugins.mod-vendor-vendor-build.entry-prefix */
const ENTRY_PREFIX = "\0mod-vendor:";
/** @hime5 agent-plugins.mod-vendor-vendor-build.extension */
const EXTENSION = ".js";
/** @hime5 agent-plugins.mod-vendor-vendor-build.virtual-directory */
const VIRTUAL_DIRECTORY = "_virtual";
/** @hime5 agent-plugins.mod-vendor-vendor-build.package-file */
const PACKAGE_FILE = "package.json";
/** @hime5 agent-plugins.mod-vendor-vendor-build.shown-errors */
const SHOWN_ERRORS = 3;
/** @hime5 agent-plugins.mod-vendor-vendor-build.header */
const HEADER = "Build failed";
/** @hime5 agent-plugins.mod-vendor-vendor-build.no-detail */
const NO_DETAIL = "Run the bundle to see the error.";
/** @hime5 agent-plugins.mod-vendor-vendor-build.open-bracket */
const OPEN_BRACKET = "[";
/** @hime5 agent-plugins.mod-vendor-vendor-build.close-bracket */
const CLOSE_BRACKET = "]";

/**
 * @hime5 agent-plugins.mod-vendor-vendor-build.vendor-request
 * @internal
 */
export interface VendorRequest {
  readonly name: string;
  readonly names: readonly string[];
  readonly types: readonly string[];
  readonly from: string;
}

const isCodeChar = (char: string): boolean => (char >= "A" && char <= "Z") || char === "_";

const isErrorLine = (line: string): boolean =>
  pipe(
    Str.indexOf(OPEN_BRACKET)(line),
    Option.map((start) => Str.slice(start + OPEN_BRACKET.length)(line)),
    Option.flatMap((rest) =>
      pipe(
        Str.indexOf(CLOSE_BRACKET)(rest),
        Option.map((end) => Str.takeLeft(end)(rest)),
      ),
    ),
    Option.exists(
      (code) => Str.isNonEmpty(code) && pipe(Str.split(code, ""), Arr.every(isCodeChar)),
    ),
  );

const linesOf = (error: unknown): readonly string[] =>
  pipe(
    Option.liftPredicate(error, Predicate.isError),
    Option.map(({ message }) => message),
    Option.getOrElse(() => String(error)),
    stripVTControlCharacters,
    Str.split("\n"),
    Arr.map(Str.trim),
    Arr.filter(Str.isNonEmpty),
  );

const bundleErrorDetail = (error: unknown): string => {
  const lines = linesOf(error);
  return pipe(
    lines,
    Arr.filter(isErrorLine),
    Arr.take(SHOWN_ERRORS),
    Arr.match({
      onEmpty: () =>
        pipe(
          lines,
          Arr.findFirst((line) => !Str.startsWith(HEADER)(line)),
          Option.getOrElse(() => NO_DETAIL),
        ),
      onNonEmpty: Arr.join(" "),
    }),
  );
};

const packageDirectory = Effect.fn(function* packageDirectory(request: VendorRequest) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const base = path.join(request.from, PACKAGE_FILE);
  const manifest = yield* Effect.try({
    try: () => Option.fromUndefinedOr(findPackageJSON(request.name, base)),
    catch: () => `${request.name} is not installed, so it cannot be bundled.`,
  }).pipe(
    Effect.flatMap(
      Effect.fromOption(() => `${request.name} is not installed, so it cannot be bundled.`),
    ),
  );
  return yield* fs.realPath(path.dirname(manifest)).pipe(Effect.mapError(({ message }) => message));
});

const fileNameOf = ({ name }: PreRenderedChunk): string => `${vendoredName(name)}${EXTENSION}`;

const isChunk = (output: OutputAsset | OutputChunk): output is OutputChunk =>
  output.type === "chunk";

/** @hime5 agent-plugins.mod-vendor-vendor-build.virtual-plugin */
interface VirtualPlugin {
  readonly name: string;
  readonly resolveId: (id: string) => string | null;
  readonly load: (id: string) => string | null;
}

const entryOf = (name: string): string => `${ENTRY_PREFIX}${name}`;

const vendorPlugin = (requests: readonly VendorRequest[]): VirtualPlugin => {
  const requestOf = (id: string): Option.Option<VendorRequest> =>
    Arr.findFirst(requests, ({ name }) => entryOf(name) === id);
  return {
    name: "mod-vendor",
    resolveId: (id) =>
      pipe(
        requestOf(id),
        Option.map(() => id),
        Option.getOrNull,
      ),
    load: (id) =>
      pipe(
        requestOf(id),
        Option.map(({ name, names }) => entrySource(name, names)),
        Option.getOrNull,
      ),
  };
};

const runtimeFiles = Effect.fn(function* runtimeFiles(
  requests: Arr.NonEmptyReadonlyArray<VendorRequest>,
) {
  const built = yield* Effect.tryPromise({
    try: () =>
      rolldown({
        input: pipe(
          requests,
          Arr.map(({ name }) => [name, entryOf(name)] as const),
          Rec.fromEntries,
        ),
        cwd: Arr.headNonEmpty(requests).from,
        platform: "neutral",
        logLevel: "silent",
        plugins: [vendorPlugin(requests)],
        experimental: { attachDebugInfo: "none" },
      }),
    catch: bundleErrorDetail,
  });
  const output = yield* Effect.tryPromise({
    try: () =>
      built.generate({
        format: "esm",
        preserveModules: true,
        entryFileNames: fileNameOf,
        charset: "ascii",
        virtualDirname: VIRTUAL_DIRECTORY,
      }),
    catch: bundleErrorDetail,
  }).pipe(Effect.ensuring(Effect.promise(() => built.close())));
  return pipe(
    output.output,
    Arr.filter(isChunk),
    Arr.map((chunk) => [chunk.fileName, chunk.code] as const),
  );
});

/** @internal */
export const vendorFiles = Effect.fn(function* vendorFiles(requests: readonly VendorRequest[]) {
  yield* Effect.forEach(requests, packageDirectory, { concurrency: 1, discard: true });
  const runtime = yield* pipe(
    requests,
    Arr.filter(({ names }) => Arr.isReadonlyArrayNonEmpty(names)),
    Arr.match({
      onEmpty: () => Effect.succeed([]),
      onNonEmpty: runtimeFiles,
    }),
  );
  const declarations = yield* Effect.forEach(
    requests,
    (request) =>
      declarationFiles(
        request.name,
        Arr.dedupe([...request.names, ...request.types]),
        request.from,
      ),
    { concurrency: 1 },
  );
  return Rec.fromEntries([...runtime, ...Arr.flatten(declarations)]);
});
