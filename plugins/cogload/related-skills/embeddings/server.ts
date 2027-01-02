import { localServer } from "@r_masseater/local-rpc-server";

import { SERVED } from "./served.ts";

/**
 * @hime5 cogload.related-skills.embeddings.server.embedding-server
 * @internal
 */
export const embeddingServer = localServer({
  ...SERVED,
  main: new URL("../../related-skills/embeddings/main.ts", import.meta.url),
});
