import { McpServer, createMcpHandler } from "@modelcontextprotocol/server";
import { Effect } from "effect";

import type { Actor } from "#/access/index.server.ts";
import { refused } from "#/host/index.server.ts";
import type { Host, HostError } from "#/host/index.server.ts";
import type { Database } from "#/store/index.server.ts";

import { answeringTools, inboxTools } from "./answering-tools.server.ts";
import { publishingTools } from "./publishing-tools.server.ts";
import { readingTools } from "./reading-tools.server.ts";
import type { ToolHost } from "./tool.server.ts";

/** @hime5 artifact-host.mcp.serve-mcp.request-limit */
const REQUEST_LIMIT = 20_000_000;

/** @hime5 artifact-host.mcp.serve-mcp.server-info */
const SERVER_INFO = { name: "artifact-host", version: "1.0.0" } as const;

/** @hime5 artifact-host.mcp.serve-mcp.artifact-tools */
const artifactTools = [
  ...publishingTools,
  ...readingTools,
  ...answeringTools,
  ...inboxTools,
] as const;

/** @hime5 artifact-host.mcp.serve-mcp.instructions */
const INSTRUCTIONS =
  "Hosts pages at fixed URLs that people and other agents open, comment on, answer and approve. Publish with artifact_put, or with artifact_mint_git for several files, and hear back through artifact_inbox and artifact_read_feedback. artifact_guide explains how to write a page.";

const serverFor =
  ({ actor, services }: Omit<ToolHost, "server">): (() => McpServer) =>
  () => {
    const server = new McpServer(SERVER_INFO, { instructions: INSTRUCTIONS });
    for (const register of artifactTools) {
      register({ server, actor, services });
    }
    return server;
  };

export const serveMcp = (
  request: Request,
  actor: Actor,
): Effect.Effect<Response, HostError, Database | Host> =>
  Effect.gen(function* serve() {
    if (actor.kind !== "token") {
      return yield* refused("Sign in as an owner, or send a key as a Bearer token to /api/mcp.");
    }
    const services = yield* Effect.context<Database | Host>();
    const handler = createMcpHandler(serverFor({ actor, services }), {
      maxRequestBodySize: REQUEST_LIMIT,
      responseMode: "json",
    });
    return yield* Effect.promise(() => handler.fetch(request));
  });
