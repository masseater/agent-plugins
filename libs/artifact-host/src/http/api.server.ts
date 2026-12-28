import { Effect, Record, Schema, pipe } from "effect";

import { isOwner, issueToken } from "#/access/index.server.ts";
import type { Actor } from "#/access/index.server.ts";
import type { Publishing } from "#/artifact/index.server.ts";
import {
  AckInboxInput,
  HandOverInput,
  NewTokenInput,
  PollInboxInput,
  UnreadInput,
} from "#/contract/index.ts";
import { missing, refused, rejected } from "#/host/index.server.ts";
import { ackInbox, handOver, pollInbox, unreadConsumers } from "#/inbox/index.server.ts";

/** @hime5 artifact-host.http.api.endpoint */
type Endpoint = (body: unknown, actor: Actor) => Publishing<unknown>;

const endpoint =
  <Input>(
    input: Schema.Codec<Input, unknown>,
    run: (given: Input, actor: Actor) => Publishing<unknown>,
  ): Endpoint =>
  (body, actor) =>
    Schema.decodeUnknownEffect(input)(body).pipe(
      Effect.mapError(({ message }) => rejected(message)),
      Effect.flatMap((given) => run(given, actor)),
    );

const issueForOwner = (input: typeof NewTokenInput.Type, actor: Actor): Publishing<unknown> =>
  Effect.gen(function* issue() {
    const owns = yield* isOwner(actor);
    if (!owns) {
      return yield* refused("Only the owner can issue access tokens.");
    }
    return yield* issueToken(input);
  });

/** @hime5 artifact-host.http.api.endpoints */
const ENDPOINTS: Readonly<Record<string, Endpoint>> = {
  "/api/inbox/poll": endpoint(PollInboxInput, pollInbox),
  "/api/inbox/ack": endpoint(AckInboxInput, ackInbox),
  "/api/inbox/unread": endpoint(UnreadInput, ({ notify }) => unreadConsumers(notify)),
  "/api/inbox/hand-over": endpoint(HandOverInput, handOver),
  "/api/tokens": endpoint(NewTokenInput, issueForOwner),
};

const jsonBody = (request: Request): Publishing<unknown> =>
  Effect.tryPromise({
    try: () => request.json(),
    catch: () => rejected("Send a JSON body."),
  });

export const serveApi = (request: Request, actor: Actor): Publishing<Response> =>
  Effect.gen(function* serve() {
    if (actor.kind !== "token") {
      return yield* refused("Send an access token as a Bearer token.");
    }
    const { pathname } = new URL(request.url);
    const run = yield* pipe(
      ENDPOINTS,
      Record.get(pathname),
      Effect.fromOption,
      Effect.mapError(missing),
    );
    const body = yield* jsonBody(request);
    const answer = yield* run(body, actor);
    return Response.json(answer, { headers: { "cache-control": "no-store" } });
  });
