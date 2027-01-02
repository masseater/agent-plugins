import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, Option, Ref, Schema } from "effect";
import { Digest } from "effect/crypto";
import { TestClock } from "effect/testing";

import { jsonText } from "#hooks/index.ts";
import type { JevBackend } from "#hooks/index.ts";

import type { Cache } from "./cache.ts";
import type { EvaluatorConfig, HttpReply, Send } from "./evaluator-attempts.ts";
import { makeEvaluator } from "./evaluator.ts";
import type { Answers } from "./provider-reply.ts";

/** @hime5 cc-jev-pruner.jevgrep-evaluator-test.ok */
const OK = 200;
/** @hime5 cc-jev-pruner.jevgrep-evaluator-test.unauthorized */
const UNAUTHORIZED = 401;
/** @hime5 cc-jev-pruner.jevgrep-evaluator-test.busy */
const BUSY = 503;
/** @hime5 cc-jev-pruner.jevgrep-evaluator-test.once */
const ONCE = 1;
/** @hime5 cc-jev-pruner.jevgrep-evaluator-test.twice */
const TWICE = 2;
/** @hime5 cc-jev-pruner.jevgrep-evaluator-test.request */
const REQUEST = { state: { query: "events" }, questions: { useful: "Is the source useful?" } };

/** @hime5 cc-jev-pruner.jevgrep-evaluator-test.failed */
const FAILED = 500;
/** @hime5 cc-jev-pruner.jevgrep-evaluator-test.ok-end */
const OK_END = 300;
/** @hime5 cc-jev-pruner.jevgrep-evaluator-test.limit */
const LIMIT = 100;
/** @hime5 cc-jev-pruner.jevgrep-evaluator-test.passed-count */
const PASSED_COUNT = 1;
const decodeBody = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Unknown));

const BACKEND: JevBackend = {
  url: "https://api.cloudflare.com/client/v4/accounts/account/ai/run/@cf/cloudflare/clef-flash",
  token: "secret-token",
  model: "clef-flash",
  headers: { "cf-aig-gateway-id": "default", "cf-aig-metadata": "{}" },
};

const reply = (status: number, body: unknown): HttpReply => ({
  status,
  ok: status >= OK && status < OK_END,
  text: jsonText(body),
  retryAfter: Option.none(),
});

/** @hime5 cc-jev-pruner.jevgrep-evaluator-test.sent */
interface Sent {
  readonly url: string;
  readonly body: unknown;
}

/** @hime5 cc-jev-pruner.jevgrep-evaluator-test.fake */
interface Fake {
  readonly send: Send;
  readonly sent: Ref.Ref<readonly Sent[]>;
}

const fakeSend = Effect.fn(function* fakeSend(replies: readonly HttpReply[]) {
  const queue = yield* Ref.make(replies);
  const sent = yield* Ref.make<readonly Sent[]>([]);
  const send: Send = (request) =>
    Ref.update(sent, (all) => [
      ...all,
      { url: request.url, body: Option.getOrNull(decodeBody(request.body)) },
    ]).pipe(
      Effect.andThen(
        Ref.modify(queue, (left) => [
          Option.getOrElse(Arr.head(left), () => reply(FAILED, { error: "no more replies" })),
          Arr.drop(left, PASSED_COUNT),
        ]),
      ),
    );
  return { send, sent } satisfies Fake;
});

const memoryCache = Effect.fn(function* memoryCache() {
  const entries = yield* Ref.make<Readonly<Record<string, Answers>>>({});
  return {
    get: (key: string): Effect.Effect<Option.Option<Answers>> =>
      entries.pipe(
        Ref.get,
        Effect.map((all) => Option.fromUndefinedOr(all[key])),
      ),
    put: (key: string, answers: Answers): Effect.Effect<void> =>
      Ref.update(entries, (all) => ({ ...all, [key]: answers })),
    issues: Effect.succeed([]),
  } satisfies Cache;
});

const configFor = (fake: Fake, cache: Cache): EvaluatorConfig => ({
  backend: BACKEND,
  cache,
  policyVersion: "{}",
  requestLimit: LIMIT,
  send: fake.send,
});

const evaluatorWith = Effect.fn(function* evaluatorWith(replies: readonly HttpReply[]) {
  const fake = yield* fakeSend(replies);
  const cache = yield* memoryCache();
  const evaluator = yield* makeEvaluator(configFor(fake, cache));
  return { fake, evaluator };
});

layer(Digest.layerWebCrypto)("makeEvaluator", (it) => {
  it.effect("asks Clef Flash through the gateway a noul question and returns its probability", () =>
    Effect.gen(function* asks() {
      const { fake, evaluator } = yield* evaluatorWith([
        reply(OK, { result: { answers: { useful: { type: "noul", noul: 0.8 } } } }),
      ]);
      const answers = yield* evaluator.evaluate(REQUEST, false);
      const sent = yield* Ref.get(fake.sent);

      expect(answers).toStrictEqual({ useful: 0.8 });
      expect(Option.getOrNull(Arr.head(sent))).toMatchObject({
        url: "https://api.cloudflare.com/client/v4/accounts/account/ai/run/@cf/cloudflare/clef-flash",
        body: {
          model: "clef-flash",
          state: { query: "events" },
          questions: { useful: { type: "noul", instructions: "Is the source useful?" } },
        },
      });
    }),
  );

  it.effect("retries a server error once and then succeeds", () =>
    Effect.gen(function* retries() {
      const { evaluator } = yield* evaluatorWith([
        reply(BUSY, { error: "busy" }),
        reply(OK, { result: { answers: { useful: { type: "noul", noul: 0.3 } } } }),
      ]);
      const answers = yield* evaluator.evaluate(REQUEST, false);
      const requests = yield* evaluator.requests;

      expect([answers, requests]).toStrictEqual([{ useful: 0.3 }, TWICE]);
    }).pipe(TestClock.withLive),
  );
});

layer(Digest.layerWebCrypto)("makeEvaluator failures", (it) => {
  it.effect("fails as authentication on 401 and keeps the key out of the message", () =>
    Effect.gen(function* unauthorized() {
      const { evaluator } = yield* evaluatorWith([
        reply(UNAUTHORIZED, { error: { message: "bad key secret-token" } }),
      ]);
      const failure = yield* Effect.flip(evaluator.evaluate(REQUEST, false));

      expect([failure.kind, failure.message]).toStrictEqual([
        "authentication",
        "HTTP 401: bad key [redacted]",
      ]);
    }),
  );

  it.effect("never turns an answer without a probability into a score", () =>
    Effect.gen(function* invalid() {
      const { evaluator } = yield* evaluatorWith([
        reply(OK, { result: { answers: {} } }),
        reply(OK, { result: { answers: { useful: { type: "noul", noul: TWICE } } } }),
      ]);
      const failure = yield* Effect.flip(evaluator.evaluate(REQUEST, false));

      expect(failure.kind).toBe("provider");
    }).pipe(TestClock.withLive),
  );

  it.effect("answers a repeated request from the cache", () =>
    Effect.gen(function* cached() {
      const { evaluator } = yield* evaluatorWith([
        reply(OK, { result: { answers: { useful: { type: "noul", noul: 0.6 } } } }),
      ]);
      yield* evaluator.evaluate(REQUEST, false);
      const again = yield* evaluator.evaluate(REQUEST, false);
      const hits = yield* evaluator.cacheHits;
      const requests = yield* evaluator.requests;

      expect([again, hits, requests]).toStrictEqual([{ useful: 0.6 }, ONCE, ONCE]);
    }),
  );
});
