import { expect, layer } from "@effect/vitest";
import {
  Array as Arr,
  DateTime,
  Effect,
  Fiber,
  Layer,
  Option,
  Record as Rec,
  Ref,
  Schema,
  pipe,
} from "effect";
import { HttpClient, HttpClientRequest, HttpClientResponse } from "effect/http";
import { TestClock } from "effect/testing";
import { Webhook } from "standardwebhooks";

import { WakeNotice } from "#/contract/index.ts";

import { postingWaker } from "./post-notice.server.ts";
import { wake } from "./waker.server.ts";

/** @hime5 holon.wake.post-notice-test.phrase */
const PHRASE = "a phrase of the test";

/** @hime5 holon.wake.post-notice-test.target */
const TARGET = Option.some({ url: "https://wake.example.com/holon", secret: PHRASE });

/** @hime5 holon.wake.post-notice-test.notice */
const NOTICE = { id: "7", notify: ["claude"], project: "chan_1" };

/** @hime5 holon.wake.post-notice-test.unavailable */
const UNAVAILABLE = 503;

/** @hime5 holon.wake.post-notice-test.accepted */
const ACCEPTED = 202;

/** @hime5 holon.wake.post-notice-test.notice-json */
const NoticeJson = Schema.fromJsonString(WakeNotice);

/** @hime5 holon.wake.post-notice-test.milliseconds */
const MILLISECONDS = 1000;

/** @hime5 holon.wake.post-notice-test.sent */
type Sent = Readonly<{ headers: Readonly<Record<string, string>>; body: string }>;

const answering = (
  statuses: readonly number[],
  sent: Ref.Ref<readonly Sent[]>,
): HttpClient.HttpClient =>
  HttpClient.make((request) =>
    Effect.gen(function* answer() {
      const web = yield* HttpClientRequest.toWeb(request).pipe(Effect.orDie);
      const body = yield* Effect.promise(() => web.text());
      const before = yield* Ref.getAndUpdate(
        sent,
        Arr.append({ headers: Rec.fromEntries(web.headers), body }),
      );
      const status = pipe(
        Arr.get(statuses, before.length),
        Option.getOrElse(() => ACCEPTED),
      );
      return HttpClientResponse.fromWeb(request, new Response("", { status }));
    }),
  );

const sentFor = Effect.fn(function* sentFor(statuses: readonly number[]) {
  const sent = yield* Ref.make<readonly Sent[]>([]);
  const client = Layer.succeed(HttpClient.HttpClient, answering(statuses, sent));
  const waker = yield* postingWaker(TARGET, (work) => work).pipe(
    Layer.provide(client),
    Layer.build,
  );
  const waking = yield* wake(NOTICE).pipe(Effect.provideContext(waker), Effect.forkChild);
  yield* TestClock.adjust("1 minute");
  yield* Fiber.join(waking);
  return yield* Ref.get(sent);
}, Effect.scoped);

layer(Layer.empty)("a wake target", (it) => {
  it.effect("gets a notice that it can check and that names only the members", () =>
    Effect.gen(function* verified() {
      const [first] = yield* sentFor([ACCEPTED]);
      const { headers, body } = yield* Effect.fromNullishOr(first);
      const sentAt = DateTime.makeUnsafe(Number(headers["webhook-timestamp"]) * MILLISECONDS);
      const signer = new Webhook(PHRASE, { format: "raw" });

      const notice = yield* Schema.decodeEffect(NoticeJson)(body);

      expect(notice).toStrictEqual(NOTICE);
      expect(headers).toMatchObject({
        "webhook-id": NOTICE.id,
        "webhook-signature": signer.sign(NOTICE.id, DateTime.toDate(sentAt), body),
      });
    }),
  );

  it.effect("is asked again when it is not available", () =>
    Effect.gen(function* repeated() {
      const sent = yield* sentFor([UNAVAILABLE, UNAVAILABLE]);

      expect(sent).toHaveLength([UNAVAILABLE, UNAVAILABLE, ACCEPTED].length);
    }),
  );
});
