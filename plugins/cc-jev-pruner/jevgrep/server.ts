import { start } from "@r_masseater/node-repo/command";
import { Layer } from "effect";
import { McpProtocol, McpServer } from "effect/ai";
import { Command } from "effect/cli";
import { Digest } from "effect/crypto";

import { Handlers } from "#jevgrep/handlers.ts";
import { ParsingLive } from "#jevgrep/parsing.ts";
import { HOOK } from "#jevgrep/search-env.ts";
import { JevgrepTools } from "#jevgrep/tools.ts";

/** @hime5 cc-jev-pruner.jevgrep-server.version */
const VERSION = "1.0.0";

/** @hime5 cc-jev-pruner.jevgrep-server.server */
const Server = McpServer.layerStdio({
  name: HOOK,
  version: VERSION,
  protocols: [McpProtocol.v2025_11_25, McpProtocol.v2025_06_18, McpProtocol.v2025_03_26],
  registrations: McpServer.toolkit(JevgrepTools).pipe(Layer.provide(Handlers)),
  onStdinEnd: "interrupt",
});

/** @hime5 cc-jev-pruner.jevgrep-server.command */
const command = Command.make(HOOK, {}, () => Layer.launch(Server)).pipe(
  Command.provide(Layer.mergeAll(Digest.layerWebCrypto, ParsingLive)),
);

start({ version: VERSION }, { command });
