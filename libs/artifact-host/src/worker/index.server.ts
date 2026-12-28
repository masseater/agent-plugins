import { runner } from "@r_masseater/workers-otel/workers-tracing/effect";
import { WorkerEntrypoint } from "cloudflare:workers";
import { Effect, Option } from "effect";

import { serveHost } from "#/http/index.server.ts";
import { liveLayer } from "#/live.server.ts";

import { serveView } from "./serve-view.server.ts";
import type { Fetcher } from "./serve-view.server.ts";
import { viewerOf } from "./viewer.server.ts";

const runHost = runner(liveLayer);

/** @hime5 artifact-host.worker.index.assets */
type Assets = Readonly<{ ASSETS: Readonly<{ fetch: Fetcher }> }>;

/** @stability experimental */
export class ArtifactHostWorker extends WorkerEntrypoint<Assets> {
  public override fetch(request: Request): Promise<Response> {
    const { ctx, env } = this;
    const served = serveHost(request).pipe(
      Effect.flatMap(
        Option.match({
          onSome: (answer) => Effect.succeed(answer),
          onNone: () =>
            serveView(request, {
              assets: (asked) => env.ASSETS.fetch(asked),
              viewer: viewerOf(ctx, env),
            }),
        }),
      ),
    );
    return runHost(served);
  }
}
