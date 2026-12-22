import { SqliteClient } from "@effect/sql-sqlite-node";
import { localDirectory } from "@r_masseater/node-repo/local-state";
import { DefaultServices } from "drizzle-orm/effect-sqlite-node";
import { Effect, Layer, Path } from "effect";

import { embedderLayer } from "#hooks/embedder.ts";

import { workspaceIndexLayer } from "./workspace-index.ts";

/** @hime5 kogane.hooks-serve-suggestions-index-layer.owner */
const OWNER = "kogane";
/** @hime5 kogane.hooks-serve-suggestions-index-layer.vector-file */
const VECTOR_FILE = "cache.sqlite";

/**
 * @hime5 kogane.hooks-serve-suggestions-index-layer.index-layer
 * @internal
 */
export const indexLayer = Layer.unwrap(
  Effect.gen(function* located() {
    const path = yield* Path.Path;
    const models = yield* localDirectory({ owner: OWNER, name: "models" });
    const vectors = yield* localDirectory({ owner: OWNER, name: "vectors" });
    return Layer.provide(workspaceIndexLayer, [
      embedderLayer(models),
      SqliteClient.layer({ filename: path.join(vectors, VECTOR_FILE) }),
      DefaultServices,
    ]);
  }),
);
