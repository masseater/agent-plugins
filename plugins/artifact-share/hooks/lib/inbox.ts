import { Array as Arr, Effect, Schema, pipe } from "effect";
import { HttpClient, HttpClientRequest, HttpClientResponse } from "effect/http";

import type { HostSettings } from "./settings.ts";

/** @hime5 artifact-share.hooks.lib.inbox.limit */
const LIMIT = 20;

/** @hime5 artifact-share.hooks.lib.inbox.text */
const Text = Schema.optionalKey(Schema.String);

/** @hime5 artifact-share.hooks.lib.inbox.unread */
const Unread = Schema.Struct({
  seq: Schema.Finite,
  artifactSlug: Schema.String,
  actorId: Schema.String,
  blocking: Schema.Boolean,
  payload: Schema.Struct({
    kind: Schema.String,
    injectionFlagged: Schema.Boolean,
    screened: Schema.Boolean,
    revision: Schema.optionalKey(Schema.Finite),
    decision: Text,
    questionKey: Text,
    sanitizedSummary: Text,
    sanitizedPreview: Text,
    sanitizedAnswer: Text,
    sanitizedNotePreview: Text,
  }),
});

export type InboxEvent = typeof Unread.Type;

/** @hime5 artifact-share.hooks.lib.inbox.polled */
const Polled = Schema.Struct({
  latestSeq: Schema.Finite,
  hasMore: Schema.Boolean,
  events: Schema.Array(Unread),
});

/** @hime5 artifact-share.hooks.lib.inbox.claimed */
const Claimed = Schema.Struct({ claimedSeqs: Schema.Array(Schema.Finite) });

const asked = Effect.fn(function* asked(
  { url, token }: HostSettings,
  path: string,
  body: Readonly<Record<string, number | string>>,
) {
  const client = (yield* HttpClient.HttpClient).pipe(HttpClient.filterStatusOk);
  const request = HttpClientRequest.post(new URL(path, url)).pipe(
    HttpClientRequest.bearerToken(token),
    HttpClientRequest.bodyJsonUnsafe(body),
  );
  return yield* client.execute(request);
});

/** @internal */
export const unreadEvents = Effect.fn(function* unreadEvents(
  host: HostSettings,
  consumerId: string,
) {
  const response = yield* asked(host, "/api/inbox/poll", { consumerId, limit: LIMIT });
  return yield* HttpClientResponse.schemaBodyJson(Polled)(response);
});

/** @internal */
export const claimEvents = Effect.fn(function* claimEvents(
  host: HostSettings,
  consumerId: string,
  { events, latestSeq }: typeof Polled.Type,
) {
  if (Arr.isReadonlyArrayEmpty(events)) {
    return [];
  }
  const response = yield* asked(host, "/api/inbox/ack", { consumerId, throughSeq: latestSeq });
  const { claimedSeqs } = yield* HttpClientResponse.schemaBodyJson(Claimed)(response);
  return pipe(
    events,
    Arr.filter(({ seq }) => pipe(claimedSeqs, Arr.contains(seq))),
  );
});

export const hasBlocking = (events: readonly InboxEvent[]): boolean =>
  pipe(
    events,
    Arr.some(({ blocking }) => blocking),
  );
