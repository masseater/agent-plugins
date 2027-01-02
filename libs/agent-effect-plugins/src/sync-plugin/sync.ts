import { pathToFileURL } from "node:url";

import { NODE_MODULES_DIRECTORY, PACKAGE_JSON_FILE } from "@r_masseater/glossary";
import { Array as Arr, Effect, FileSystem, Option, Path, Schema, pipe } from "effect";

import { moduleFiles, orphanedFiles, pluginNameOf, staleFiles } from "#/define-plugin/index.ts";
import type { PluginFile } from "#/define-plugin/index.ts";

/** @hime5 agent-effect-plugins.sync.definition-file */
const DEFINITION = "plugin.ts";

/** @hime5 agent-effect-plugins.sync.skipped-directories */
const SKIPPED = new Set([NODE_MODULES_DIRECTORY, ".git"]);

/** @hime5 agent-effect-plugins.sync.package-fields-schema */
const PackageFieldsSchema = Schema.Struct({
  name: Schema.String,
  description: Schema.optionalKey(Schema.String),
  version: Schema.optionalKey(Schema.String),
  private: Schema.optionalKey(Schema.Boolean),
});

const decodePackage = Schema.decodeUnknownEffect(Schema.fromJsonString(PackageFieldsSchema));

const taggedError = Schema.TaggedError;

export class PluginUnloadable extends taggedError<
  PluginUnloadable,
  { readonly brand: unique symbol }
>()("PluginUnloadable", { directory: Schema.String, reason: Schema.String }) {}

/** @hime5 agent-effect-plugins.sync.plugin-sync */
export type PluginSync = Readonly<{
  directory: string;
  stale: readonly PluginFile[];
  orphaned: readonly string[];
}>;

const isDefinitionDirectory = Effect.fn(function* isDefinitionDirectory(directory: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const definition = yield* fs.exists(path.join(directory, DEFINITION));
  const manifest = yield* fs.exists(path.join(directory, PACKAGE_JSON_FILE));
  return definition && manifest;
});

const childDirectories = Effect.fn(function* childDirectories(directory: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const names = yield* fs.readDirectory(directory);
  const children = yield* Effect.forEach(
    pipe(
      names,
      Arr.filter((name) => !SKIPPED.has(name)),
    ),
    (name) => {
      const child = path.join(directory, name);
      return fs.stat(child).pipe(
        Effect.map((info) => Option.liftPredicate(child, () => info.type === "Directory")),
        Effect.tapError(Effect.logDebug),
        Effect.orElseSucceed(() => Option.none<string>()),
      );
    },
    { concurrency: 8 },
  );
  return Arr.getSomes(children);
});

/** @internal */
export const findPlugins = Effect.fn(function* findIn(
  directory: string,
): Effect.fn.Return<readonly string[], never, FileSystem.FileSystem | Path.Path> {
  const here = yield* isDefinitionDirectory(directory).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => false),
  );
  const children = yield* childDirectories(directory).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed((): readonly string[] => []),
  );
  const below = yield* Effect.forEach(children, findPlugins, { concurrency: 4 });
  return [...Option.toArray(Option.liftPredicate(directory, () => here)), ...Arr.flatten(below)];
});

const unloadable =
  (directory: string) =>
  (cause: unknown): PluginUnloadable =>
    PluginUnloadable.make({ directory, reason: String(cause) });

const generated = Effect.fn(function* generated(directory: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const text = yield* fs.readFileString(path.join(directory, PACKAGE_JSON_FILE));
  const { private: unpublished, version, ...fields } = yield* decodePackage(text);
  const loaded = yield* Effect.tryPromise({
    try: (): Promise<unknown> => import(pathToFileURL(path.join(directory, DEFINITION)).href),
    catch: unloadable(directory),
  });
  const published = pipe(
    Option.fromUndefinedOr(version),
    Option.filter(() => unpublished !== true),
    Option.match({ onNone: () => ({}), onSome: (shipped) => ({ version: shipped }) }),
  );
  return yield* moduleFiles(loaded, { ...fields, ...published, name: pluginNameOf(fields.name) });
});

/** @internal */
export const planPlugin = Effect.fn(function* planPlugin(directory: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const files = yield* generated(directory).pipe(Effect.mapError(unloadable(directory)));
  const read = (file: string): Effect.Effect<Option.Option<string>> =>
    fs
      .readFileString(path.join(directory, file))
      .pipe(Effect.tapError(Effect.logDebug), Effect.option);
  const current = yield* Effect.forEach(
    files,
    ({ path: file }) => read(file).pipe(Effect.map((text) => [file, text] as const)),
    { concurrency: 4 },
  );
  const texts = new Map(current);
  const orphaned = yield* orphanedFiles(files, read);
  const plan: PluginSync = {
    directory,
    orphaned,
    stale: staleFiles(files, (file) => Option.flatten(Option.fromUndefinedOr(texts.get(file)))),
  };
  return plan;
});

/** @internal */
export const writePlugin = Effect.fn(function* writePlugin({
  directory,
  stale,
  orphaned,
}: PluginSync) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  yield* Effect.forEach(
    stale,
    ({ path: file, text }) => {
      const target = path.join(directory, file);
      return fs
        .makeDirectory(path.dirname(target), { recursive: true })
        .pipe(Effect.andThen(fs.writeFileString(target, text)));
    },
    { concurrency: 1, discard: true },
  );
  yield* Effect.forEach(orphaned, (file) => fs.remove(path.join(directory, file)), {
    concurrency: 1,
    discard: true,
  });
});
