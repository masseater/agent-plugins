import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, Fiber, MutableRef, Option, Schema, Struct, pipe } from "effect";
import { Base64 } from "effect/encoding";
import { TestClock } from "effect/testing";

import { WakeNotice } from "#/contract/index.ts";
import type { Host } from "#/host/index.server.ts";
import { artifacts, query } from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";

import { recordEvent, watch } from "./index.server.ts";

/** @hime5 artifact-host.inbox.webhook.test.delivery */
type Delivery = Readonly<{ id: string; signature: string; body: string }>;

/** @hime5 artifact-host.inbox.webhook.test.deliveries */
const deliveries = MutableRef.make<readonly Delivery[]>([]);

/** @hime5 artifact-host.inbox.webhook.test.statuses */
const statuses = MutableRef.make<readonly number[]>([]);

/** @hime5 artifact-host.inbox.webhook.test.ok */
const OK = 200;

/** @hime5 artifact-host.inbox.webhook.test.failing */
const FAILING = 503;

/** @hime5 artifact-host.inbox.webhook.test.gone */
const GONE = 410;

/** @hime5 artifact-host.inbox.webhook.test.at */
const AT = "2026-12-28T00:00:00.000Z";

/** @hime5 artifact-host.inbox.webhook.test.artifact */
const ARTIFACT = { id: "artifact-1", slug: "plan" } as const;

/** @hime5 artifact-host.inbox.webhook.test.webhook */
const webhook = Option.some({
  url: "https://wake.example.com/hook",
  secret: `whsec_${Base64.encode("webhook secret for tests")}`,
});

/** @hime5 artifact-host.inbox.webhook.test.notice */
const Notice = Schema.fromJsonString(WakeNotice);

const nextStatus = (): number => {
  const [status = OK, ...rest] = MutableRef.get(statuses);
  MutableRef.set(statuses, rest);
  return status;
};

const receive = (request: Request): Effect.Effect<Response> =>
  Effect.promise(() => request.text()).pipe(
    Effect.map((body) => {
      const id = request.headers.get("webhook-id") ?? "";
      const signature = request.headers.get("webhook-signature") ?? "";
      MutableRef.update(deliveries, Arr.append({ id, signature, body }));
      return new Response("", { status: nextStatus() });
    }),
  );

const prepared = (answers: readonly number[]): Effect.Effect<void, never, Database> =>
  Effect.gen(function* prepare() {
    MutableRef.set(deliveries, []);
    MutableRef.set(statuses, answers);
    yield* artifactHost.reset;
    yield* query((db) =>
      db.insert(artifacts).values({
        ...ARTIFACT,
        title: "Plan",
        searchKey: "plan",
        headRevision: 0,
        createdBy: "a",
        createdAt: AT,
        updatedAt: AT,
      }),
    );
    yield* watch(ARTIFACT.id, { consumerId: "one", notify: "project:chan_A" });
    yield* watch(ARTIFACT.id, { consumerId: "two", notify: "agent:antigravity" });
    yield* watch(ARTIFACT.id, { consumerId: "silent" });
  });

const answered = (actorId: string): Effect.Effect<void, never, Host | Database> =>
  recordEvent({
    artifact: ARTIFACT,
    actorId,
    blocking: true,
    payload: {
      kind: "ask_answered",
      decisionId: "d",
      questionKey: "q",
      sanitizedAnswer: "yes",
      injectionFlagged: false,
      screened: true,
    },
  });

/** @hime5 artifact-host.inbox.webhook.test.pushed */
const pushed = recordEvent({
  artifact: ARTIFACT,
  actorId: "someone",
  blocking: false,
  payload: {
    kind: "file_pushed",
    revision: 1,
    beforeHash: "",
    afterHash: "a",
    changedPaths: [],
    sanitizedSummary: "",
    injectionFlagged: false,
    screened: true,
  },
});

/** @hime5 artifact-host.inbox.webhook.test.moment */
const moment = TestClock.withLive(Effect.sleep("50 millis"));

const throughRetries = <Success, Requirements>(
  work: Effect.Effect<Success, never, Requirements>,
): Effect.Effect<Success, never, Requirements> =>
  Effect.gen(function* passTime() {
    const running = yield* Effect.forkChild(work);
    const clock = yield* TestClock.adjust("1 second").pipe(
      Effect.andThen(moment),
      Effect.forever,
      Effect.forkChild,
    );
    const result = yield* Fiber.join(running);
    yield* Fiber.interrupt(clock);
    return result;
  });

const idsDelivered = (): readonly string[] =>
  pipe(MutableRef.get(deliveries), Arr.map(Struct.get("id")));

layer(artifactHost.layerOf({ settings: { webhook }, send: receive }))("webhook", (it) => {
  it.effect("起こす相手の名前を付け、操作した本人の購読と版の追加では送らない", () =>
    Effect.gen(function* delivered() {
      yield* prepared([]);
      yield* pushed;
      yield* answered("one");
      const sent = MutableRef.get(deliveries);
      const notices = yield* Effect.forEach(sent, ({ body }) => Schema.decodeEffect(Notice)(body), {
        concurrency: 1,
      });

      const ids = pipe(notices, Arr.map(Struct.get("id")));
      const signature = pipe(sent, Arr.map(Struct.get("signature")), Arr.join(""));

      expect(notices).toMatchObject([{ notify: ["agent:antigravity"] }]);
      expect(ids).toStrictEqual(idsDelivered());
      expect(signature).toMatch(/^v1,[A-Za-z0-9+/]+=*$/u);
    }),
  );

  it.effect("失敗したら同じ id で送り直し、410 が返ったら以後は送らない", () =>
    Effect.gen(function* retried() {
      yield* prepared([FAILING, FAILING, OK, GONE]);
      yield* throughRetries(answered("one"));
      yield* answered("one");
      yield* answered("one");

      const [first, second, third, fourth, ...rest] = idsDelivered();

      expect([second, third]).toStrictEqual([first, first]);
      expect(fourth).not.toBe(first);
      expect(rest).toStrictEqual([]);
    }),
  );
});
