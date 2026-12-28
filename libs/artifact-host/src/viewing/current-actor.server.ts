import { Effect, Option, Predicate, pipe } from "effect";
import { HttpServerRequest } from "effect/http";

import { GUEST, identify } from "#/access/index.server.ts";
import type { Actor } from "#/access/index.server.ts";
import type { Host } from "#/host/index.server.ts";
import type { Database } from "#/store/index.server.ts";

/** @hime5 artifact-host.viewing.current-actor.current-request */
const currentRequest = Effect.serviceOption(HttpServerRequest.HttpServerRequest);

/** @hime5 artifact-host.viewing.current-actor.current-actor */
export const currentActor: Effect.Effect<Actor, never, Database | Host> = currentRequest.pipe(
  Effect.flatMap(
    Option.match({
      onNone: () => Effect.succeed(GUEST),
      onSome: ({ headers }) =>
        identify(new Headers(headers)).pipe(Effect.orElseSucceed(() => GUEST)),
    }),
  ),
);

const zoneOf = (source: object): Option.Option<string> =>
  pipe(
    Option.liftPredicate(source, Predicate.hasProperty("cf")),
    Option.map(({ cf }) => cf),
    Option.filter(Predicate.hasProperty("timezone")),
    Option.map(({ timezone }) => timezone),
    Option.filter(Predicate.isString),
  );

/** @hime5 artifact-host.viewing.current-actor.current-zone */
export const currentZone: Effect.Effect<string> = currentRequest.pipe(
  Effect.map((request) =>
    pipe(
      request,
      Option.flatMap(({ source }) => zoneOf(source)),
      Option.getOrElse(() => "UTC"),
    ),
  ),
);
