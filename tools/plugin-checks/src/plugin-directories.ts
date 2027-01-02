import { Array as Arr, Effect, FileSystem, Order, Path, pipe } from "effect";

/** @hime5 plugin-checks.plugin-directories.plugins */
const PLUGINS = "plugins";
/** @hime5 plugin-checks.plugin-directories.concurrency */
const CONCURRENCY = 4;

/** @internal */
export const pluginsWith = Effect.fn(function* pluginsWith(root: string, file: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const plugins = path.join(root, PLUGINS);
  const names = yield* fs
    .readDirectory(plugins)
    .pipe(
      Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed<readonly string[]>([])),
    );
  const directories = pipe(
    Arr.sort(names, Order.String),
    Arr.map((name) => path.join(plugins, name)),
  );
  return yield* Effect.filter(
    directories,
    (plugin) =>
      fs
        .exists(path.join(plugin, file))
        .pipe(Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed(false))),
    { concurrency: CONCURRENCY },
  );
});
