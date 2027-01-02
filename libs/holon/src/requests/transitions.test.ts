import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, Option, Result, Struct, pipe } from "effect";

import { State } from "#/contract/index.ts";
import type { EntryKind, ReportedState } from "#/contract/index.ts";

import { addToRequest, cancelRequest, handOverRequest } from "./direct.server.ts";
import { readReplies } from "./read-replies.server.ts";
import type { Refused } from "./refused.ts";
import { saveMember, saveRole } from "./register.server.ts";
import { sendRequest } from "./send-request.server.ts";
import { reportRequest, takeRequest } from "./work.server.ts";

type StateName = typeof State.Type;

/** @hime5 holon.requests.transitions-test.outcome */
type Outcome = readonly [state: StateName, kind: typeof EntryKind.Type] | "refused";

type Operation = Effect.Effect<void, Refused, Effect.Services<ReturnType<typeof reportRequest>>>;

/** @hime5 holon.requests.transitions-test.source */
const SOURCE = { verifiedSender: "owner@example.com" };

/** @hime5 holon.requests.transitions-test.initial-attempt */
const INITIAL_ATTEMPT = 1;

/** @hime5 holon.requests.transitions-test.boss */
const BOSS = { as: "boss" } as const;

/** @hime5 holon.requests.transitions-test.hand */
const HAND = { as: "hand", attempt: INITIAL_ATTEMPT } as const;

/** @hime5 holon.requests.transitions-test.prepared */
const prepared = Effect.gen(function* prepare() {
  yield* holonTest.reset;
  yield* saveRole({ name: "director", kind: "director", takes: "Asks" });
  yield* saveRole({ name: "triage", kind: "worker", takes: "Anything", isDefault: true });
  yield* saveMember({ name: "boss", roles: ["director"] });
  yield* saveMember({ name: "hand", roles: ["triage"] });
  const { id } = yield* sendRequest({ ...BOSS, text: "Do it" }, SOURCE);
  return id;
});

const take = (id: number): Operation => takeRequest({ as: "hand", id }).pipe(Effect.asVoid);

/** @hime5 holon.requests.transitions-test.reach */
const REACH = {
  queued: () => Effect.void,
  working: take,
  waiting: (id: number) =>
    take(id).pipe(Effect.andThen(reportRequest({ ...HAND, id, state: "waiting", text: "Which?" }))),
  done: (id: number) =>
    take(id).pipe(Effect.andThen(reportRequest({ ...HAND, id, state: "done", text: "Made" }))),
  failed: (id: number) =>
    take(id).pipe(Effect.andThen(reportRequest({ ...HAND, id, state: "failed", text: "Broke" }))),
  canceled: (id: number) =>
    take(id).pipe(Effect.andThen(cancelRequest({ ...BOSS, id, text: "Not needed" }))),
} as const;

const report =
  (state: typeof ReportedState.Type) =>
  (id: number): Operation =>
    reportRequest({ ...HAND, id, state, text: "Report" }).pipe(Effect.asVoid);

/** @hime5 holon.requests.transitions-test.operations */
const OPERATIONS = {
  add: (id: number) => addToRequest({ ...BOSS, id, text: "More" }).pipe(Effect.asVoid),
  cancel: (id: number) => cancelRequest({ ...BOSS, id, text: "Stop" }).pipe(Effect.asVoid),
  handOver: (id: number) => handOverRequest({ ...BOSS, id, text: "Next one" }).pipe(Effect.asVoid),
  take,
  progress: report("working"),
  ask: report("waiting"),
  finish: report("done"),
  fail: report("failed"),
} as const;

/** @hime5 holon.requests.transitions-test.progressed */
const PROGRESSED: Outcome = ["working", "note"];

/** @hime5 holon.requests.transitions-test.stopped */
const STOPPED: Outcome = ["canceled", "cancel"];

/** @hime5 holon.requests.transitions-test.requeued */
const REQUEUED: Outcome = ["queued", "handover"];

/** @hime5 holon.requests.transitions-test.asked */
const ASKED: Outcome = ["waiting", "question"];

/** @hime5 holon.requests.transitions-test.finished */
const FINISHED: Outcome = ["done", "result"];

/** @hime5 holon.requests.transitions-test.failed */
const FAILED: Outcome = ["failed", "failure"];

/** @hime5 holon.requests.transitions-test.expected */
const EXPECTED: Readonly<Record<keyof typeof OPERATIONS, Readonly<Record<StateName, Outcome>>>> = {
  add: {
    queued: ["queued", "note"],
    working: PROGRESSED,
    waiting: ["working", "answer"],
    done: "refused",
    failed: "refused",
    canceled: "refused",
  },
  cancel: {
    queued: STOPPED,
    working: STOPPED,
    waiting: STOPPED,
    done: "refused",
    failed: "refused",
    canceled: "refused",
  },
  handOver: {
    queued: REQUEUED,
    working: REQUEUED,
    waiting: REQUEUED,
    done: "refused",
    failed: REQUEUED,
    canceled: "refused",
  },
  take: {
    queued: ["working", "take"],
    working: "refused",
    waiting: "refused",
    done: "refused",
    failed: "refused",
    canceled: "refused",
  },
  progress: {
    queued: "refused",
    working: PROGRESSED,
    waiting: PROGRESSED,
    done: "refused",
    failed: "refused",
    canceled: "refused",
  },
  ask: {
    queued: "refused",
    working: ASKED,
    waiting: ASKED,
    done: "refused",
    failed: "refused",
    canceled: "refused",
  },
  finish: {
    queued: "refused",
    working: FINISHED,
    waiting: FINISHED,
    done: "refused",
    failed: "refused",
    canceled: "refused",
  },
  fail: {
    queued: "refused",
    working: FAILED,
    waiting: FAILED,
    done: "refused",
    failed: "refused",
    canceled: "refused",
  },
};

/** @hime5 holon.requests.transitions-test.cases */
const CASES = pipe(
  ["add", "cancel", "handOver", "take", "progress", "ask", "finish", "fail"] as const,
  Arr.flatMap((operation) =>
    pipe(
      Struct.keys(State.enums),
      Arr.map((from) => ({ operation, from, expected: EXPECTED[operation][from] })),
    ),
  ),
);

const seenAs = Effect.fn(function* seenAs(id: number) {
  const { requests } = yield* readReplies({ ...BOSS, id });
  const { state, holder, entries } = yield* Effect.fromOption(Arr.head(requests));
  return { state, holder, kinds: pipe(entries, Arr.map(Struct.get("kind"))) };
});

/** @hime5 holon.requests.transitions-test.seen */
type Seen = Readonly<{
  state: StateName;
  holder: string | null;
  kinds: readonly (typeof EntryKind.Type)[];
}>;

const holderIn = (state: StateName): string | null =>
  pipe(
    Option.liftPredicate("hand", () => state === "working" || state === "waiting"),
    Option.getOrNull,
  );

const wantedAfter = (before: Seen, expected: Outcome): Seen => {
  if (expected === "refused") {
    return before;
  }
  const [state, kind] = expected;
  return { state, holder: holderIn(state), kinds: pipe(before.kinds, Arr.append(kind)) };
};

layer(holonTest.layer)("a request", (it) => {
  it.effect.each(CASES)("$operation on a $from request", ({ operation, from, expected }) =>
    Effect.gen(function* moves() {
      const id = yield* prepared;
      yield* REACH[from](id);
      const before = yield* seenAs(id);
      const outcome = yield* Effect.result(OPERATIONS[operation](id));
      const after = yield* seenAs(id);

      expect(Result.isFailure(outcome)).toBe(expected === "refused");
      expect(after).toStrictEqual(wantedAfter(before, expected));
    }),
  );
});
