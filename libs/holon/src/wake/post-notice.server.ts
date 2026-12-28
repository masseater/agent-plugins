import { DateTime, Effect, Layer, Option, Schedule, Schema, String as Str, pipe } from "effect";
import { HttpClient, HttpClientRequest } from "effect/http";
import { Webhook } from "standardwebhooks";

import { WakeNotice } from "#/contract/index.ts";

import { Waker } from "./waker.server.ts";

/** @hime5 holon.wake.post-notice.target */
export type Target = Readonly<{ url: string; secret: string }>;

/** @hime5 holon.wake.post-notice.background */
export type Background = (work: Effect.Effect<void>) => Effect.Effect<void>;

/** @hime5 holon.wake.post-notice.secret-prefix */
const SECRET_PREFIX = "whsec_";

/** @hime5 holon.wake.post-notice.milliseconds */
const MILLISECONDS = 1000;

/** @hime5 holon.wake.post-notice.attempt-limit */
const ATTEMPT_LIMIT = "5 seconds";

/** @hime5 holon.wake.post-notice.retries */
const RETRIES = { schedule: Schedule.exponential("500 millis"), times: 3 } as const;

/** @hime5 holon.wake.post-notice.success */
const SUCCESS = { from: 200, until: 300 } as const;

/** @hime5 holon.wake.post-notice.notice-json */
const NoticeJson = Schema.fromJsonString(WakeNotice);

const taggedError = Schema.TaggedError;

class NotDelivered extends taggedError<NotDelivered, { readonly brand: unique symbol }>()(
  "NotDelivered",
  { reason: Schema.String },
) {}

const signerOf = (secret: string): Webhook => {
  if (pipe(secret, Str.startsWith(SECRET_PREFIX))) {
    return new Webhook(secret);
  }
  return new Webhook(secret, { format: "raw" });
};

const signedHeaders = Effect.fn(function* signedHeaders(secret: string, id: string, body: string) {
  const now = yield* DateTime.nowAsDate;
  return {
    "webhook-id": id,
    "webhook-timestamp": String(Math.floor(now.getTime() / MILLISECONDS)),
    "webhook-signature": signerOf(secret).sign(id, now, body),
  };
});

const deliverOnce = Effect.fn(function* deliverOnce(
  { url, secret }: Target,
  id: string,
  body: string,
) {
  const headers = yield* signedHeaders(secret, id, body);
  const request = HttpClientRequest.post(url).pipe(
    HttpClientRequest.setHeaders(headers),
    HttpClientRequest.bodyText(body, "application/json"),
  );
  const { status } = yield* HttpClient.execute(request).pipe(
    Effect.timeout(ATTEMPT_LIMIT),
    Effect.mapError(({ message }) => NotDelivered.make({ reason: message })),
  );
  if (status < SUCCESS.from || status >= SUCCESS.until) {
    return yield* NotDelivered.make({ reason: `The wake target answered ${status}.` });
  }
  return yield* Effect.void;
});

/** @stability experimental */
export const postingWaker = (
  target: Option.Option<Target>,
  background: Background,
): Layer.Layer<Waker, never, HttpClient.HttpClient> =>
  Layer.effect(
    Waker,
    Effect.gen(function* buildWaker() {
      const context = yield* Effect.context<HttpClient.HttpClient>();
      const post = Effect.fn(function* post(to: Target, notice: typeof WakeNotice.Type) {
        const body = yield* Schema.encodeEffect(NoticeJson)(notice).pipe(Effect.orDie);
        yield* deliverOnce(to, notice.id, body).pipe(
          Effect.retry(RETRIES),
          Effect.catch(({ reason }) =>
            Effect.logWarning("holon.wake-failed").pipe(
              Effect.annotateLogs({ id: notice.id, reason }),
            ),
          ),
        );
      });
      return Waker.of({
        wake: (notice) =>
          Option.match(target, {
            onNone: () => Effect.void,
            onSome: (to) => background(post(to, notice).pipe(Effect.provideContext(context))),
          }),
      });
    }),
  );
