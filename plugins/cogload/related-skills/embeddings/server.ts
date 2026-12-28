import { localServer } from "@r_masseater/local-rpc-server";

import { EmbeddingRpcs } from "./rpcs.ts";

/** @hime5 cogload.related-skills.embeddings.server.main */
const MAIN = "../../related-skills/embeddings/main.ts";

/**
 * @hime5 cogload.related-skills.embeddings.server.embedding-server
 * @internal
 */
export const embeddingServer = localServer({
  owner: "cogload",
  rpcs: EmbeddingRpcs,
  main: new URL(MAIN, import.meta.url),
  stopAfter: "15 minutes",
});
