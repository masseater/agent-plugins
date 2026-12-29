import type { Option } from "effect";
import { Effect, Record as Rec, Schema, String as Str, pipe } from "effect";

import type { Publishing } from "#/artifact/index.server.ts";
import { AckInboxInput, PollInboxInput } from "#/contract/index.ts";
import { rejected } from "#/host/index.server.ts";
import { ackInbox, pollInbox } from "#/inbox/index.server.ts";
import { listeningPass } from "#/transfer/index.server.ts";

/** @hime5 artifact-host.http.listen.bearer */
const BEARER = "Bearer ";

/** @hime5 artifact-host.http.listen.json-object */
const JsonObject = Schema.fromJsonString(Schema.Record(Schema.String, Schema.Unknown));

/** @hime5 artifact-host.http.listen.serve */
type Serve = (request: Request) => Publishing<Response>;

const consumerOf = (request: Request): Publishing<string> =>
  listeningPass
    .unseal(pipe(request.headers.get("authorization") ?? "", Str.slice(BEARER.length)))
    .pipe(Effect.map(({ consumerId }) => consumerId));

const listening =
  <Input>(input: Schema.Codec<Input, object>, run: (given: Input) => Publishing<unknown>): Serve =>
  (request) =>
    Effect.gen(function* serve() {
      const consumerId = yield* consumerOf(request);
      const text = yield* Effect.promise(() => request.text());
      const given = yield* Schema.decodeEffect(JsonObject)(text).pipe(
        Effect.flatMap((body) => Schema.decodeEffect(input)({ ...body, consumerId })),
        Effect.mapError(({ message }) => rejected(message)),
      );
      const answer = yield* run(given);
      return Response.json(answer, { headers: { "cache-control": "no-store" } });
    });

/** @hime5 artifact-host.http.listen.endpoints */
const ENDPOINTS: Readonly<Record<string, Serve>> = {
  "/api/inbox/poll": listening(PollInboxInput, pollInbox),
  "/api/inbox/ack": listening(AckInboxInput, ackInbox),
};

export const listeningAt = (pathname: string): Option.Option<Serve> =>
  pipe(ENDPOINTS, Rec.get(pathname));
