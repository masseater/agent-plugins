import { EmbeddingRpcs } from "./rpcs.ts";

/**
 * @hime5 cogload.related-skills.embeddings.served.served
 * @internal
 */
export const SERVED = {
  owner: "cogload",
  rpcs: EmbeddingRpcs,
  stopAfter: "15 minutes",
} as const;
