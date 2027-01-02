import { createRequire } from "node:module";

import { PACKAGE_JSON_FILE } from "@r_masseater/glossary";
import { Effect, Path, Predicate, Schema } from "effect";

/** @hime5 cogload.tuning-page.vite.preview-server */
export interface PreviewServer {
  readonly resolvedUrls: { readonly local: readonly string[] } | null;
  readonly close: () => Promise<void>;
}

/** @hime5 cogload.tuning-page.vite.vite */
export interface Vite {
  readonly build: (config: object) => Promise<unknown>;
  readonly preview: (config: object) => Promise<PreviewServer>;
}

const taggedError = Schema.TaggedError;

export class ViteFailed extends taggedError<ViteFailed, { readonly brand: unique symbol }>()(
  "ViteFailed",
  { reason: Schema.String },
) {}

const isVite = Schema.is(
  Schema.declare(
    (value): value is Vite =>
      Predicate.hasProperty(value, "build") && Predicate.hasProperty(value, "preview"),
  ),
);

export const viteCall = <Value>(run: () => Promise<Value>): Effect.Effect<Value, ViteFailed> =>
  Effect.tryPromise({
    try: run,
    catch: (failure) => ViteFailed.make({ reason: String(failure) }),
  });

const loadFrom = Effect.fn(function* loadFrom(manifest: string, name: string) {
  const loaded = yield* Effect.try({
    try: (): unknown => createRequire(manifest)(name),
    catch: (failure) => ViteFailed.make({ reason: String(failure) }),
  });
  if (!isVite(loaded)) {
    return yield* ViteFailed.make({ reason: `${name} does not export build and preview` });
  }
  return loaded;
});

/** @internal */
export const projectVite = Effect.fn(function* projectVite(root: string) {
  const path = yield* Path.Path;
  const manifest = path.join(root, PACKAGE_JSON_FILE);
  return yield* loadFrom(manifest, "vite").pipe(
    Effect.catch(() => loadFrom(manifest, "vite-plus")),
  );
});
