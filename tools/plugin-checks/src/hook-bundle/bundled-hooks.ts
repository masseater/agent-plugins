import { fileURLToPath, pathToFileURL } from "node:url";

import { SCRIPT_EXTENSION } from "@r_masseater/glossary";
import {
  Array as Arr,
  Effect,
  Option,
  Path,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";

import { pluginsWith } from "#/plugin-directories.ts";

/** @hime5 plugin-checks.hook-bundle-bundled-hooks.plugin-module */
const PLUGIN_MODULE = "plugin.ts";
/** @hime5 plugin-checks.hook-bundle-bundled-hooks.generated */
const GENERATED = "hooks/generated/";
/** @hime5 plugin-checks.hook-bundle-bundled-hooks.concurrency */
const CONCURRENCY = 4;

/** @hime5 plugin-checks.hook-bundle-bundled-hooks.hook */
const Hook = Schema.Struct({
  entry: Schema.String,
  command: Schema.String.pipe(Schema.Array, Schema.optional),
});
/** @hime5 plugin-checks.hook-bundle-bundled-hooks.plugin-exports */
const PluginExports = Schema.Struct({
  plugin: Schema.Struct({ hooks: Hook.pipe(Schema.Array, Schema.optional) }),
});
const decodePlugin = Schema.decodeUnknownEffect(PluginExports);

/**
 * @hime5 plugin-checks.hook-bundle-bundled-hooks.bundled-plugin
 * @internal
 */
export interface BundledPlugin {
  readonly plugin: string;
  readonly directory: string;
  readonly entries: Readonly<Record<string, string>>;
}

const entryOf = ({ entry, command }: typeof Hook.Type): Option.Option<readonly [string, string]> =>
  pipe(
    Arr.head(command ?? []),
    Option.filter(
      (file) => Str.startsWith(GENERATED)(file) && Str.endsWith(SCRIPT_EXTENSION.js)(file),
    ),
    Option.map((file) => Str.slice(GENERATED.length, -SCRIPT_EXTENSION.js.length)(file)),
    Option.map((name) => [name, fileURLToPath(entry)] as const),
  );

const loaded = (file: string): Effect.Effect<typeof PluginExports.Type, string> =>
  Effect.tryPromise({
    try: (): Promise<unknown> => import(pathToFileURL(file).href),
    catch: String,
  }).pipe(Effect.flatMap(decodePlugin), Effect.mapError(String));

const bundledPlugin = Effect.fn(function* bundledPlugin(plugin: string) {
  const path = yield* Path.Path;
  const { plugin: defined } = yield* loaded(path.join(plugin, PLUGIN_MODULE));
  const entries = pipe(defined.hooks ?? [], Arr.map(entryOf), Arr.getSomes, Rec.fromEntries);
  return { plugin, directory: path.join(plugin, GENERATED), entries } satisfies BundledPlugin;
});

/** @internal */
export const bundledPlugins = Effect.fn(function* bundledPlugins(root: string) {
  const defined = yield* pluginsWith(root, PLUGIN_MODULE);
  return yield* Effect.forEach(defined, bundledPlugin, { concurrency: CONCURRENCY });
});
