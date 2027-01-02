import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, Number as Num, Schema, Struct, pipe } from "effect";

import { newId } from "#/host/index.server.ts";
import type { Host } from "#/host/index.server.ts";
import { artifacts, query } from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";

import { ackInbox, handOver, pollInbox, unreadConsumers, watch } from "./read-inbox.server.ts";
import { recordEvent } from "./record-event.server.ts";

/** @hime5 artifact-host.inbox.test.consumers */
const CONSUMERS = ["project:chan_A/thread:cmsg_1", "project:chan_A/thread:cmsg_2"] as const;

/** @hime5 artifact-host.inbox.test.notify */
const NOTIFY = "project:chan_A";

/** @hime5 artifact-host.inbox.test.person */
const PERSON = "person:reviewer@example.com";

/** @hime5 artifact-host.inbox.test.at */
const AT = "2026-12-28T00:00:00.000Z";

type Target = Parameters<typeof recordEvent>[0]["artifact"];

/** @hime5 artifact-host.inbox.test.longest-sequence */
const LONGEST_SEQUENCE = 16;

/** @hime5 artifact-host.inbox.test.step-kind */
const STEP_KINDS = ["write", "read", "failed read", "raced read"] as const;

/** @hime5 artifact-host.inbox.test.step */
const Step = Schema.Struct({
  kind: Schema.Literals(STEP_KINDS),
  who: Schema.Literals([...CONSUMERS, PERSON]),
  consumer: Schema.Literals(CONSUMERS),
});

/** @hime5 artifact-host.inbox.test.steps */
const Steps = Schema.Array(Step).check(Schema.isMaxLength(LONGEST_SEQUENCE));

type TakenStep = typeof Step.Type;

/** @hime5 artifact-host.inbox.test.delivered */
type Delivered = Readonly<{ consumer: string; seqs: readonly number[] }>;

/** @hime5 artifact-host.inbox.test.property-runs */
const PROPERTY_RUNS = { arbitrary: { numRuns: 20, seed: 2720 } } as const;

/** @hime5 artifact-host.inbox.test.prepared */
const prepared = Effect.gen(function* prepare() {
  const id = yield* newId;
  const target = { id, slug: `plan-${id}` };
  yield* query((db) =>
    db.insert(artifacts).values({
      ...target,
      title: "Plan",
      searchKey: "plan",
      headRevision: 0,
      createdBy: PERSON,
      createdAt: AT,
      updatedAt: AT,
    }),
  );
  yield* Effect.forEach(CONSUMERS, (consumerId) => watch(id, { consumerId, notify: NOTIFY }), {
    concurrency: 1,
  });
  return target;
});

const answered = (artifact: Target, actorId: string): ReturnType<typeof recordEvent> =>
  recordEvent({
    artifact,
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

const received = Effect.fn(function* received(consumerId: string) {
  const { events, latestSeq } = yield* pollInbox({ consumerId });
  const { claimedSeqs } = yield* ackInbox({ consumerId, throughSeq: latestSeq });
  return pipe(
    events,
    Arr.map(Struct.get("seq")),
    Arr.filter((seq) => pipe(claimedSeqs, Arr.contains(seq))),
  );
});

/** @hime5 artifact-host.inbox.test.reads */
const reads = {
  read: received,
  "failed read": (consumerId: string) => pollInbox({ consumerId }).pipe(Effect.as([])),
  "raced read": (consumerId: string) =>
    Effect.all([received(consumerId), received(consumerId)], { concurrency: "unbounded" }).pipe(
      Effect.map(Arr.flatten),
    ),
} as const;

const taken =
  (target: Target) =>
  ({ kind, who, consumer }: TakenStep): Effect.Effect<Delivered, never, Database | Host> => {
    if (kind === "write") {
      return answered(target, who).pipe(Effect.as({ consumer, seqs: [] }));
    }
    return reads[kind](consumer).pipe(Effect.map((seqs) => ({ consumer, seqs })));
  };

const seqsFor =
  (delivered: readonly Delivered[]) =>
  (consumer: string): readonly number[] =>
    pipe(
      delivered,
      Arr.filter((read) => read.consumer === consumer),
      Arr.flatMap(({ seqs }) => seqs),
    );

const othersWrites =
  (sequence: readonly TakenStep[]) =>
  (consumer: string): number =>
    pipe(
      sequence,
      Arr.filter(({ kind, who }) => kind === "write" && who !== consumer),
      Arr.length,
    );

const inOrderOnce = (seqs: readonly number[]): readonly number[] =>
  pipe(
    seqs,
    Arr.dedupe,
    Arr.sortWith((seq) => seq, Num.Order),
  );

layer(artifactHost.layerOf({}))("inbox", (it) => {
  it.effect.prop(
    "同時に読んでも、読み直しても、ほかの人の出来事が順番どおり 1 回ずつ届く",
    { sequence: Steps },
    ({ sequence }) =>
      Effect.gen(function* delivery() {
        const target = yield* prepared;
        const during = yield* Effect.forEach(sequence, (step) => taken(target)(step), {
          concurrency: 1,
        });
        const after = yield* Effect.forEach(
          CONSUMERS,
          (consumer) => received(consumer).pipe(Effect.map((seqs) => ({ consumer, seqs }))),
          { concurrency: 1 },
        );
        const all = pipe(CONSUMERS, Arr.map(seqsFor([...during, ...after])));
        const counts = pipe(all, Arr.map(Arr.length));
        const written = pipe(CONSUMERS, Arr.map(othersWrites(sequence)));

        expect(all).toStrictEqual(pipe(all, Arr.map(inOrderOnce)));
        expect(counts).toStrictEqual(written);
      }),
    PROPERTY_RUNS,
  );
});

layer(artifactHost.layerOf({}))("unread", (it) => {
  it.effect("既読にせずに未読の数だけを読める", () =>
    Effect.gen(function* counting() {
      const [first, second] = CONSUMERS;
      yield* artifactHost.reset;
      const target = yield* prepared;
      yield* answered(target, PERSON);
      yield* received(second);
      yield* answered(target, PERSON);
      yield* unreadConsumers(NOTIFY);
      const { consumers } = yield* unreadConsumers(NOTIFY);

      expect(consumers).toStrictEqual([
        { consumerId: first, unreadCount: 2 },
        { consumerId: second, unreadCount: 1 },
      ]);
    }),
  );

  it.effect("購読と未読を、同じ notify の中で続きのスレッドへ引き継ぐ", () =>
    Effect.gen(function* handing() {
      const [first, second] = CONSUMERS;
      const next = { toConsumerId: "project:chan_A/thread:cmsg_3", notify: NOTIFY };
      yield* artifactHost.reset;
      const target = yield* prepared;
      yield* answered(target, PERSON);
      const moved = yield* handOver({ ...next, fromConsumerId: first });
      const other = yield* handOver({ ...next, fromConsumerId: second, notify: "project:chan_B" });
      const { consumers } = yield* unreadConsumers(NOTIFY);

      expect([moved, other]).toStrictEqual([{ movedSubscriptions: 1 }, { movedSubscriptions: 0 }]);
      expect(consumers).toStrictEqual([
        { consumerId: second, unreadCount: 1 },
        { consumerId: next.toConsumerId, unreadCount: 1 },
      ]);
    }),
  );
});
