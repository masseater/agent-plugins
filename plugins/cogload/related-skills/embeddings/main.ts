import { start } from "@r_masseater/node-repo/command";
import { Command } from "effect/cli";

import { handlers } from "./handlers.ts";
import { embeddingServer } from "./server.ts";

/** @hime5 cogload.related-skills.embeddings.main.version */
const VERSION = "0.0.0";

start(
  { version: VERSION },
  { command: Command.make("embeddings", {}, () => embeddingServer.serve(handlers)) },
);
