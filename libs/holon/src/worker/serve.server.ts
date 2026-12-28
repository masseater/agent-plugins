import { Effect } from "effect";

import { enter } from "#/access/index.server.ts";
import type { Gate } from "#/access/index.server.ts";
import { serveMcp } from "#/mcp/index.server.ts";
import type { Database } from "#/store/index.server.ts";
import type { Waker } from "#/wake/index.server.ts";

/** @hime5 holon.worker.serve.mcp-path */
const MCP_PATH = "/mcp";

/** @hime5 holon.worker.serve.statuses */
const STATUSES = { denied: 403, missing: 404 } as const;

export const serve = (request: Request): Effect.Effect<Response, never, Database | Gate | Waker> =>
  enter(request.headers).pipe(
    Effect.flatMap((source) => {
      if (new URL(request.url).pathname !== MCP_PATH) {
        return Effect.succeed(new Response("Not Found", { status: STATUSES.missing }));
      }
      return serveMcp(request, source);
    }),
    Effect.catchTag("Denied", ({ reason }) =>
      Effect.logWarning("holon.access-denied").pipe(
        Effect.annotateLogs({ reason }),
        Effect.as(new Response("Forbidden", { status: STATUSES.denied })),
      ),
    ),
  );
