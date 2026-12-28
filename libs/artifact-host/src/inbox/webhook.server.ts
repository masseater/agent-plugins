import { and, eq, isNotNull, ne } from "drizzle-orm";
import {
  Array as Arr,
  Clock,
  Effect,
  Option,
  Result,
  Schedule,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { Base64 } from "effect/encoding";

import { WakeNotice } from "#/contract/index.ts";
import type { InboxEvent } from "#/contract/index.ts";
import { Host, rejected } from "#/host/index.server.ts";
import type { HostError, WebhookTarget } from "#/host/index.server.ts";
import { inboxWatchers, nowIso, query, stoppedWebhooks } from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";

type Event = typeof InboxEvent.Type;

/** @hime5 artifact-host.inbox.webhook.secret-prefix */
const SECRET_PREFIX = "whsec_";

/** @hime5 artifact-host.inbox.webhook.milliseconds */
const MILLISECONDS = 1000;

/** @hime5 artifact-host.inbox.webhook.gone */
const GONE = 410;

/** @hime5 artifact-host.inbox.webhook.attempt-limit */
const ATTEMPT_LIMIT = "5 seconds";

/** @hime5 artifact-host.inbox.webhook.retries */
const RETRIES = { schedule: Schedule.exponential("500 millis"), times: 3 } as const;

/** @hime5 artifact-host.inbox.webhook.notice-json */
const NoticeJson = Schema.fromJsonString(WakeNotice);

const wakes = ({ payload }: Event): boolean => {
  if (payload.kind === "comment_added") {
    return payload.sentToAi;
  }
  return payload.kind !== "file_pushed";
};

const secretBytes = (secret: string): Uint8Array =>
  pipe(
    Option.liftPredicate(secret, Str.startsWith(SECRET_PREFIX)),
    Option.map(Str.slice(SECRET_PREFIX.length)),
    Option.flatMap((encoded) => Result.getSuccess(Base64.decode(encoded))),
    Option.getOrElse(() => new TextEncoder().encode(secret)),
  );

const isStopped = (url: string): Effect.Effect<boolean, never, Database> =>
  query((db) => db.select().from(stoppedWebhooks).where(eq(stoppedWebhooks.url, url))).pipe(
    Effect.map(Arr.isReadonlyArrayNonEmpty),
  );

const stop = (url: string): Effect.Effect<void, never, Database> =>
  nowIso.pipe(
    Effect.flatMap((stoppedAt) =>
      query((db) => db.insert(stoppedWebhooks).values({ url, stoppedAt }).onConflictDoNothing()),
    ),
  );

const signedRequest = Effect.fn(function* signedRequest(
  { url, secret }: WebhookTarget,
  id: string,
  body: string,
) {
  const { primitives } = yield* Host;
  const now = yield* Clock.currentTimeMillis;
  const timestamp = String(Math.floor(now / MILLISECONDS));
  const signed = new TextEncoder().encode(`${id}.${timestamp}.${body}`);
  const signature = yield* primitives.hmac(secretBytes(secret), signed);
  return new Request(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "webhook-id": id,
      "webhook-timestamp": timestamp,
      "webhook-signature": `v1,${Base64.encode(signature)}`,
    },
    body,
  });
});

const settle = (
  url: string,
  { ok, status }: Response,
): Effect.Effect<void, HostError, Database> => {
  if (status === GONE) {
    return stop(url);
  }
  if (ok) {
    return Effect.void;
  }
  return Effect.fail(rejected(`The webhook answered ${status}.`));
};

const attempt = (
  target: WebhookTarget,
  id: string,
  body: string,
): Effect.Effect<void, HostError, Host | Database> =>
  Effect.gen(function* deliverOnce() {
    const { send } = yield* Host;
    const request = yield* signedRequest(target, id, body);
    const response = yield* send(request).pipe(
      Effect.timeoutOrElse({
        duration: ATTEMPT_LIMIT,
        orElse: () => Effect.fail(rejected("The webhook did not answer in time.")),
      }),
    );
    yield* settle(target.url, response);
  });

const watchingNotifies = (
  artifactId: string,
  actorId: string,
): Effect.Effect<readonly string[], never, Database> =>
  query((db) =>
    db
      .selectDistinct({ notify: inboxWatchers.notify })
      .from(inboxWatchers)
      .where(
        and(
          eq(inboxWatchers.artifactId, artifactId),
          ne(inboxWatchers.consumerId, actorId),
          isNotNull(inboxWatchers.notify),
        ),
      )
      .orderBy(inboxWatchers.notify),
  ).pipe(Effect.map(Arr.flatMap(({ notify }) => Option.toArray(Option.fromNullishOr(notify)))));

const deliver = (
  target: WebhookTarget,
  artifactId: string,
  event: Event,
): Effect.Effect<void, never, Host | Database> =>
  Effect.gen(function* deliverEvent() {
    const notify = yield* watchingNotifies(artifactId, event.actorId);
    const stopped = yield* isStopped(target.url);
    if (stopped || !Arr.isReadonlyArrayNonEmpty(notify)) {
      return;
    }
    const id = `evt_${event.seq}`;
    const body = yield* Schema.encodeEffect(NoticeJson)({ id, notify, event }).pipe(Effect.orDie);
    yield* attempt(target, id, body).pipe(
      Effect.retry(RETRIES),
      Effect.catch((error) =>
        Effect.logWarning("artifact-host.webhook-failed", { id, reason: error.message }),
      ),
    );
  });

export const announce = (
  artifactId: string,
  event: Event,
): Effect.Effect<void, never, Host | Database> =>
  Effect.gen(function* announceEvent() {
    const { background, settings } = yield* Host;
    const services = yield* Effect.context<Host | Database>();
    const target = settings.webhook.pipe(Option.filter(() => wakes(event)));
    yield* Option.match(target, {
      onNone: () => Effect.void,
      onSome: (webhook) =>
        background(deliver(webhook, artifactId, event).pipe(Effect.provide(services))),
    });
  });
