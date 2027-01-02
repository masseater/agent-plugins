import { localServer } from "@r_masseater/local-rpc-server";
import { start } from "@r_masseater/node-repo/command";
import { Command } from "effect/cli";

import { handlers } from "./handlers.ts";
import { SERVED } from "./served.ts";

/** @hime5 cogload.related-skills.embeddings.main.version */
const VERSION = "0.0.0";

/** @hime5 cogload.related-skills.embeddings.main.server */
const server = localServer({ ...SERVED, main: new URL(import.meta.url) });

start(
  { version: VERSION },
  { command: Command.make("embeddings", {}, () => server.serve(handlers)) },
);
