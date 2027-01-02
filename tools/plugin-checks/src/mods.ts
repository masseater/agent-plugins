import { modDirectoriesOf } from "@r_masseater/agent-effect-plugins";
import { Array as Arr, Effect, FileSystem, Option, Path, pipe } from "effect";

import { pluginsWith } from "./plugin-directories.ts";

/** @hime5 plugin-checks.mods.plugin-file */
const PLUGIN_FILE = ".claude-plugin/plugin.json";
/** @hime5 plugin-checks.mods.hooks-file-2 */
const HOOKS_FILE = "hooks/hooks.json";
/** @hime5 plugin-checks.mods.concurrency */
const CONCURRENCY = 4;

/**
 * @hime5 plugin-checks.mods.mod
 * @internal
 */
export interface Mod {
  readonly plugin: string;
  readonly directory: string;
}

const modsOfPlugin = Effect.fn(function* modsOfPlugin(plugin: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const hooks = yield* fs.readFileString(path.join(plugin, HOOKS_FILE)).pipe(
    Effect.asSome,
    Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed(Option.none<string>())),
  );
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
