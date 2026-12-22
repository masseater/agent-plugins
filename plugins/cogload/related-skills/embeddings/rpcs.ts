import { Schema } from "effect";
import { Rpc, RpcGroup } from "effect/rpc";

import { EmbeddingFailed } from "./embedding-failed.ts";

/** @hime5 cogload.related-skills.embeddings.rpcs.vector */
const Vector = Schema.Array(Schema.Finite);

/**
 * @hime5 cogload.related-skills.embeddings.rpcs.vectors
 * @internal
 */
export const Vectors = Schema.Array(Vector);

/** @hime5 cogload.related-skills.embeddings.rpcs.document */
const Document = Schema.Struct({ title: Schema.String, text: Schema.String });

/** @internal */
export class EmbeddingRpcs extends RpcGroup.make(
  Rpc.make("EmbedQuery", {
    payload: { query: Schema.String },
    success: Vector,
    error: EmbeddingFailed,
  }),
  Rpc.make("EmbedDocuments", {
    payload: { documents: Schema.Array(Document) },
    success: Vectors,
    error: EmbeddingFailed,
  }),
) {}
