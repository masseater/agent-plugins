import { Assets } from "@alchemy.run/cloudflare-runtime/core/bindings";
import { Effect, FileSystem, Path } from "effect";

/** @hime5 worker-runtime.served-assets.served-assets */
export type ServedAssets = Readonly<{
  binding: string;
  directory: string;
  runWorkerFirst: readonly string[];
}>;

const rulesIn = Effect.fn(function* rulesIn(key: string, file: string) {
  const fs = yield* FileSystem.FileSystem;
  return yield* fs.readFileString(file).pipe(
    Effect.map((text) => ({ [key]: text })),
    Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed({})),
  );
});

/** @stability experimental */
export const assetsOf = Effect.fn(function* assetsOf({
  binding,
  directory,
  runWorkerFirst,
}: ServedAssets) {
  const path = yield* Path.Path;
  const headers = yield* rulesIn("headers", path.join(directory, "_headers"));
  const redirects = yield* rulesIn("redirects", path.join(directory, "_redirects"));
  return {
    bindings: [Assets.local(binding)],
    settings: {
      assets: { directory, runWorkerFirst: [...runWorkerFirst], ...headers, ...redirects },
    },
  };
});
