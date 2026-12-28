import { start } from "@r_masseater/node-repo/command";
import { Layer } from "effect";
import { McpProtocol, McpServer } from "effect/ai";
import { Command } from "effect/cli";
import { Digest } from "effect/crypto";

import { sessionsStore } from "#/hooks/index.ts";

import { Handlers } from "./handlers.ts";
import { SarashinaTools } from "./tools.ts";

/** @hime5 sarashina-equipment.mcp-server.name */
const SERVER_NAME = "sarashina";
/** @hime5 sarashina-equipment.mcp-server.version */
const VERSION = "1.0.0";

/** @hime5 sarashina-equipment.mcp-server.server */
const Server = McpServer.layerStdio({
  name: SERVER_NAME,
  version: VERSION,
  protocols: [McpProtocol.v2025_11_25, McpProtocol.v2025_06_18, McpProtocol.v2025_03_26],
  registrations: McpServer.toolkit(SarashinaTools).pipe(Layer.provide(Handlers)),
  onStdinEnd: "interrupt",
});

/** @hime5 sarashina-equipment.mcp-server.command */
const command = Command.make(SERVER_NAME, {}, () => Layer.launch(Server)).pipe(
  Command.provide(Layer.mergeAll(Digest.layerWebCrypto, sessionsStore)),
);

start({ version: VERSION }, { command });
