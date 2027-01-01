import { runner } from "@r_masseater/workers-otel/workers-tracing/effect";
import { WorkerEntrypoint } from "cloudflare:workers";
import { Effect } from "effect";

import type { RequestsRpc, RpcAnswer, RpcRequest } from "#/contract/index.ts";
import { liveLayer } from "#/live.server.ts";
import { hasUnread, sendRequest } from "#/requests/index.server.ts";

import { serve } from "./serve.server.ts";

const runHolon = runner(liveLayer);

/** @hime5 holon.worker.index.binding-source */
const BINDING_SOURCE = { verifiedSender: "service-binding" } as const;

/**
 * @hime5 holon.worker.index.holon-worker
 * @stability experimental
 */
export const holonWorker = {
  fetch: (request: Request): Promise<Response> => runHolon(serve(request)),
};

/** @stability experimental */
export class Requests extends WorkerEntrypoint implements RequestsRpc {
  public send(request: RpcRequest): Promise<RpcAnswer> {
    return runHolon(
      sendRequest(request, BINDING_SOURCE).pipe(
        Effect.map(({ id, role }) => ({ id, role })),
        Effect.annotateLogs({ entrypoint: this.ctx.props }),
      ),
    );
  }

  public hasUnread(member: string): Promise<boolean> {
    return runHolon(hasUnread(member).pipe(Effect.annotateLogs({ entrypoint: this.ctx.props })));
  }
}
