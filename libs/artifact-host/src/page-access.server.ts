import { Effect, Number as Num, String as Str, pipe } from "effect";
import type { Option } from "effect";

import { GUEST, enter, identify, isOwner, revisionFor } from "./access/index.server.ts";
import type { Actor } from "./access/index.server.ts";
import type { Host } from "./host/index.server.ts";
import type { Database } from "./store/index.server.ts";

/** @hime5 artifact-host.worker.page-access-server.seen */
type Seen = Effect.Effect<boolean, never, Database | Host>;

const entered = (actor: Actor, slug: string, version: Option.Option<number>): Seen =>
  enter(slug, actor).pipe(
    Effect.flatMap((entrance) => revisionFor(entrance, version)),
    Effect.as(true),
    Effect.orElseSucceed(() => false),
  );

const seesPage = (actor: Actor, pathname: string): Seen => {
  const [, page = "", slug = "", kind = "", first = "", second = ""] = pipe(
    pathname,
    Str.split("/"),
  );
  if (page !== "a") {
    return isOwner(actor);
  }
  if (kind !== "compare") {
    return entered(actor, slug, Num.parse(first));
  }
  return Effect.all(
    [entered(actor, slug, Num.parse(first)), entered(actor, slug, Num.parse(second))],
    {
      concurrency: "unbounded",
    },
  ).pipe(Effect.map(([before, after]) => before && after));
};

/** @stability experimental */
export const mayView = (request: Request): Seen =>
  identify(request.headers).pipe(
    Effect.orElseSucceed(() => GUEST),
    Effect.flatMap((actor) => seesPage(actor, new URL(request.url).pathname)),
  );
