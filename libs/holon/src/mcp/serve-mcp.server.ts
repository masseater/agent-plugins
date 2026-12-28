import { McpServer, createMcpHandler } from "@modelcontextprotocol/server";
import { Effect } from "effect";

import type { Source } from "#/requests/index.server.ts";
import type { Database } from "#/store/index.server.ts";
import type { Waker } from "#/wake/index.server.ts";

import { directorTools } from "./director-tools.server.ts";
import { registryTools } from "./registry-tools.server.ts";
import type { ToolHost } from "./tool.server.ts";
import { workerTools } from "./worker-tools.server.ts";

/** @hime5 holon.mcp.serve-mcp.request-limit */
const REQUEST_LIMIT = 1_000_000;

/** @hime5 holon.mcp.serve-mcp.server-info */
const SERVER_INFO = { name: "holon", version: "1.0.0" } as const;

/** @hime5 holon.mcp.serve-mcp.instructions */
const INSTRUCTIONS =
  "Passes requests between AI agents. A director sends work to a role with send_request and reads the answers with read_replies. A worker reads what waits with read_requests, takes one with take_request and reports with report_request. Every call names you in as, and every result says in next what to do then.";

const serverFor =
  ({ source, services }: Omit<ToolHost, "server">): (() => McpServer) =>
  () => {
    const server = new McpServer(SERVER_INFO, { instructions: INSTRUCTIONS });
    for (const register of [...directorTools, ...workerTools, ...registryTools]) {
      register({ server, source, services });
    }
    return server;
  };

export const serveMcp = (
  request: Request,
  source: Source,
): Effect.Effect<Response, never, Database | Waker> =>
  Effect.gen(function* serve() {
    const services = yield* Effect.context<Database | Waker>();
    const handler = createMcpHandler(serverFor({ source, services }), {
      maxRequestBodySize: REQUEST_LIMIT,
      responseMode: "json",
    });
    return yield* Effect.promise(() => handler.fetch(request));
  });
