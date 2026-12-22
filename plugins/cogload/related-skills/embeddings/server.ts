import { localServer } from "@r_masseater/morvexa";
import { start } from "@r_masseater/node-repo/command";
import { Command } from "effect/cli";

import { EmbeddingRpcs } from "./rpcs.ts";

/** @hime5 cogload.related-skills.embeddings.server.version */
const VERSION = "0.0.0";

/**
 * @hime5 cogload.related-skills.embeddings.server.embedding-server
 * @internal
 */
export const embeddingServer = localServer({
  owner: "cogload",
  rpcs: EmbeddingRpcs,
  main: new URL(import.meta.url),
  stopAfter: "15 minutes",
});

if (import.meta.main) {
  const { handlers } = await import("./handlers.ts");
  start(
    { version: VERSION },
    { command: Command.make("embeddings", {}, () => embeddingServer.serve(handlers)) },
  );
}
