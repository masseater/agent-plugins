import { and, asc, eq, gte, inArray, isNull, or } from "drizzle-orm";
import { Array as Arr, Effect, Option, Struct, pipe } from "effect";

import { ROLE_KIND, State } from "#/contract/index.ts";
import type { ReadRequestsInput, ReadRequestsOutput } from "#/contract/index.ts";
import { attempts, entries, isOpen, query, requests } from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";

import { callerOf } from "./caller.server.ts";
import type { Caller } from "./caller.server.ts";
import { currentOf } from "./current.server.ts";
import { cursorAt, unreadIn } from "./unread.server.ts";
import { fullViewsOf, previewsOf } from "./view.server.ts";

/** @hime5 holon.requests.read-requests.waiting-shown */
const WAITING_SHOWN = 10;

const waitingFor = ({ name, roles }: Caller): Effect.Effect<readonly number[], never, Database> => {
  const isForCaller = and(
    inArray(requests.role, roles),
    eq(requests.state, State.enums.queued),
    isOpen,
    or(isNull(requests.member), eq(requests.member, name)),
  );
  return query((db) =>
    db.select({ id: requests.id }).from(requests).where(isForCaller).orderBy(asc(requests.id)),
  ).pipe(Effect.map((rows) => pipe(rows, Arr.map(Struct.get("id")))));
};

const readMail = Effect.fn(function* readMail(caller: Caller, after: number | undefined) {
  const isWhileHolding = and(eq(attempts.member, caller.name), gte(entries.at, attempts.takenAt));
  const unread = yield* unreadIn(
    { member: caller.name, cursor: "requestsSeq", addressed: isWhileHolding },
    after,
  );
  const queued = yield* waitingFor(caller);
  const shown = pipe(queued, Arr.take(WAITING_SHOWN));
  return {
    waiting: yield* previewsOf(shown, []),
    remaining: queued.length - shown.length,
    held: yield* previewsOf(unread.ids, unread.entries),
    last: unread.last,
    more: unread.more,
  } satisfies typeof ReadRequestsOutput.Type;
});

const readOne = Effect.fn(function* readOne(caller: Caller, id: number, after: number | undefined) {
  yield* currentOf(id);
  const queued = yield* waitingFor(caller);
  return {
    waiting: [],
    remaining: queued.length,
    held: yield* fullViewsOf([id]),
    last: yield* cursorAt({ member: caller.name, cursor: "requestsSeq" }, after),
    more: false,
  } satisfies typeof ReadRequestsOutput.Type;
});

export const readRequests = Effect.fn(function* readRequests({
  as,
  id,
  after,
}: typeof ReadRequestsInput.Type) {
  const caller = yield* callerOf(as, ROLE_KIND.worker);
  return yield* Option.match(Option.fromUndefinedOr(id), {
    onNone: () => readMail(caller, after),
    onSome: (one) => readOne(caller, one, after),
  });
});
