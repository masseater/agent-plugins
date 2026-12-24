import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  Schema,
  String as Str,
  pipe,
} from "effect";

import { pluginsWith } from "./plugin-directories.ts";

/** @hime5 agent-plugins.mods.plugin-file */
const PLUGIN_FILE = ".claude-plugin/plugin.json";
/** @hime5 agent-plugins.mods.hooks-file-2 */
const HOOKS_FILE = "hooks/hooks.json";
/** @hime5 agent-plugins.mods.concurrency */
const CONCURRENCY = 4;
/** @hime5 agent-plugins.mods.parent */
const PARENT = 1;

/** @hime5 agent-plugins.mods.modules */
const Modules = Schema.String.pipe(Schema.Array, Schema.optional);
/** @hime5 agent-plugins.mods.hooks-file */
const HooksFile = Schema.fromJsonString(Schema.Struct({ modules: Modules }));
const decodeHooks = Schema.decodeUnknownOption(HooksFile);

/**
 * @hime5 agent-plugins.mods.mod
 * @internal
 */
export interface Mod {
  readonly plugin: string;
  readonly directory: string;
}

const directoryOf = (module: string): string => {
  const parts = pipe(
    Str.split(`hooks/${module}`, "/"),
    Arr.filter((part) => part !== "" && part !== "."),
  );
  return Arr.join(Arr.dropRight(parts, PARENT), "/");
};

/** @internal */
export const modDirectoriesOf = (hooks: string): readonly string[] =>
  pipe(
    decodeHooks(hooks),
    Option.flatMap(({ modules }) => Option.fromNullishOr(modules)),
    Option.getOrElse((): readonly string[] => []),
    Arr.map(directoryOf),
    Arr.dedupe,
  );

const modsOfPlugin = Effect.fn(function* modsOfPlugin(plugin: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const hooks = yield* fs.readFileString(path.join(plugin, HOOKS_FILE)).pipe(Effect.option);
  return pipe(
    hooks,
    Option.match({ onNone: (): readonly string[] => [], onSome: modDirectoriesOf }),
    Arr.map((directory): Mod => ({ plugin, directory: path.join(plugin, directory) })),
  );
});

/** @internal */
export const modsIn = Effect.fn(function* modsIn(root: string) {
  const plugins = yield* pluginsWith(root, PLUGIN_FILE);
  const found = yield* Effect.forEach(plugins, modsOfPlugin, { concurrency: CONCURRENCY });
  return Arr.flatten(found);
});
