import { defineHook, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import { Array as Arr, Console, Effect, Layer, Option, pipe } from "effect";
import { Digest } from "effect/crypto";

import {
  EmbeddingTaskTypeSchema,
  embedText,
  loadConfig,
  pruneRemovedVectors,
  readVectorsForRoot,
  scanWorkspacesAndDeps,
  upsertVector,
  vectorsStore,
} from "./lib/index.ts";
import type { ScannedEntry } from "./lib/index.ts";

/** @hime5 sarashina-equipment.hooks.index-warmup.embed-concurrency */
const EMBED_CONCURRENCY = 2;

const indexOneEntry = Effect.fn(
  function* indexOneEntry(apiKey: Option.Option<string>, entry: ScannedEntry) {
    const doc = `${entry.name} (${entry.kind}, ${entry.directory})\n${entry.description}`;
    const vector = yield* embedText(
      { apiKey },
      doc,
      EmbeddingTaskTypeSchema.enums.retrievalDocument,
    );
    yield* upsertVector({
      id: entry.id,
      root: entry.root,
      kind: entry.kind,
      name: entry.name,
      directory: entry.directory,
      description: entry.description,
      hash: entry.hash,
      vector,
    });
  },
  Effect.ignore({ log: "Debug" }),
);

const syncVectors = Effect.fn(function* syncVectors(cwd: string, apiKey: Option.Option<string>) {
  const scanned = yield* scanWorkspacesAndDeps(cwd);
  const existing = yield* readVectorsForRoot(scanned.root);
  const hashById = new Map(
    pipe(
      existing,
      Arr.map((row): readonly [string, string] => [row.id, row.hash]),
    ),
  );
  const keepIds = new Set(
    pipe(
      scanned.entries,
      Arr.map((entry) => entry.id),
    ),
  );
  yield* pruneRemovedVectors(scanned.root, keepIds);
  const pending = pipe(
    scanned.entries,
    Arr.filter((entry) => hashById.get(entry.id) !== entry.hash),
  );
  if (Arr.isReadonlyArrayEmpty(pending)) {
    return;
  }
  yield* Effect.forEach(pending, (entry) => indexOneEntry(apiKey, entry), {
    concurrency: EMBED_CONCURRENCY,
  });
});

/**
 * @hime5 sarashina-equipment.hooks.index-warmup.index-warmup
 * @internal
 */
export const indexWarmup = defineHook({
  entry: import.meta.url,
  async: true,
  on: { SessionStart: {} },
  run: Effect.fn(
    function* run(input) {
      const config = yield* loadConfig();
      if (config.enableContextInject && Option.isSome(config.apiKey)) {
        yield* syncVectors(input.cwd, config.apiKey);
      }
      return {};
    },
    Effect.tapError(({ message }) => Console.error(`sarashina index: ${message}`)),
    Effect.orElseSucceed(() => ({})),
  ),
});

if (import.meta.main) {
  runHookWithServices(indexWarmup, {
    serviceName: "sarashina-equipment",
    services: Layer.mergeAll(Digest.layerWebCrypto, vectorsStore),
  });
}
