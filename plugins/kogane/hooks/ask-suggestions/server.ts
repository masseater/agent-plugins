import { localServer } from "@r_masseater/local-rpc-server";
import { start } from "@r_masseater/node-repo/command";
import { Command } from "effect/cli";

import { KoganeRpcs } from "./api/index.ts";

/** @hime5 kogane.hooks-server.version */
const VERSION = "0.0.0";

/**
 * @hime5 kogane.hooks-server.kogane-server
 * @internal
 */
export const koganeServer = localServer({
  owner: "kogane",
  rpcs: KoganeRpcs,
  main: new URL(import.meta.url),
  stopAfter: "30 minutes",
});

if (import.meta.main) {
  const { handlers } = await import("#hooks/ask-suggestions/serve-suggestions/index.ts");
  start(
    { version: VERSION },
    { command: Command.make("kogane", {}, () => koganeServer.serve(handlers)) },
  );
}
