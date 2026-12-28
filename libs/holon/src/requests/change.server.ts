import { and, eq, isNull } from "drizzle-orm";
import type { EffectDrizzleQueryError } from "drizzle-orm/effect-core";
import { Array as Arr, Effect, Option, Record as Rec, Schema, Struct, pipe } from "effect";
import type { Context } from "effect";

import type { EntryKind, State } from "#/contract/index.ts";
import { Database, attempts, entries, now, outputs, requests } from "#/store/index.server.ts";
import type { RequestRow, Statement } from "#/store/index.server.ts";

import { currentOf } from "./current.server.ts";
import type { Current } from "./current.server.ts";
import type { Refused } from "./refused.ts";

/** @hime5 holon.requests.change.retries */
const RETRIES = 5;

/** @hime5 holon.requests.change.one */
const ONE = 1;

/** @hime5 holon.requests.change.no-entry */
const NO_ENTRY = 0;

/** @hime5 holon.requests.change.new-entry */
type NewEntry = Readonly<{ kind: typeof EntryKind.Type; author: string; text: string }>;

/** @hime5 holon.requests.change.taker */
type Taker = Readonly<{ member: string; url: string | undefined }>;

/** @hime5 holon.requests.change.stamps */
const STAMPS = {
  reports: ["reportedAt"],
  finishes: ["reportedAt", "endedAt"],
  ends: ["endedAt"],
  stays: [],
} as const;

/** @hime5 holon.requests.change.change */
export type Change = Readonly<{
  state: typeof State.Type;
  entry: NewEntry;
  attempt: keyof typeof STAMPS | Taker;
  outputs?: readonly string[] | undefined;
  set?: Readonly<Partial<Pick<RequestRow, "role" | "member" | "project">>>;
}>;

/** @hime5 holon.requests.change.changed */
export type Changed = Readonly<{
  before: Current;
  state: typeof State.Type;
  seq: Option.Option<number>;
}>;

type Db = Context.Service.Shape<typeof Database>["db"];

/** @hime5 holon.requests.change.moment */
type Moment = Readonly<{ db: Db; request: Readonly<RequestRow>; at: number }>;

/** @hime5 holon.requests.change.saved-entry */
const SavedEntry = Schema.Struct({ seq: Schema.Finite });

const isRepeated = ({ request, latest }: Current, { state, entry, attempt }: Change): boolean =>
  request.state === state &&
  typeof attempt === "string" &&
  pipe(
    latest,
    Option.exists(({ author, text }) => author === entry.author && text === entry.text),
  );

const nextNumber = ({ latest }: Current): number => {
  const last = Option.match(latest, { onNone: () => NO_ENTRY, onSome: Struct.get("number") });
  return last + ONE;
};

const takeStatement = ({ db, request, at }: Moment, { member, url }: Taker): Statement =>
  db.insert(attempts).values({
    requestId: request.id,
    number: request.attempt + ONE,
    member,
    url,
    takenAt: at,
    reportedAt: at,
  });

const stampStatements = (
  { db, request, at }: Moment,
  attempt: keyof typeof STAMPS,
): readonly Statement[] => {
  const columns = STAMPS[attempt];
  if (Arr.isReadonlyArrayEmpty(columns)) {
    return [];
  }
  const stamps = pipe(
    columns,
    Arr.map((column) => [column, at] as const),
  );
  const isOpenAttempt = and(
    eq(attempts.requestId, request.id),
    eq(attempts.number, request.attempt),
    isNull(attempts.endedAt),
  );
  return [db.update(attempts).set(Rec.fromEntries(stamps)).where(isOpenAttempt)];
};

const attemptChange = (
  moment: Moment,
  attempt: Change["attempt"],
): Readonly<{ number: number; statements: readonly Statement[] }> => {
  const { attempt: number } = moment.request;
  if (typeof attempt === "object") {
    return { number: number + ONE, statements: [takeStatement(moment, attempt)] };
  }
  return { number, statements: stampStatements(moment, attempt) };
};

const outputStatements = (
  { db, request, at }: Moment,
  urls: readonly string[] = [],
): readonly Statement[] =>
  pipe(
    Arr.dedupe(urls),
    Arr.map((url) =>
      db
        .insert(outputs)
        .values({ requestId: request.id, url, attempt: request.attempt, at })
        .onConflictDoNothing(),
    ),
  );

const write = Effect.fn(function* write(before: Current, change: Change) {
  const at = yield* now;
  const { request } = before;
  const { state, set } = change;
  const { db, atomically } = yield* Database;
  const moment = { db, request, at };
  const { number: attempt, statements } = attemptChange(moment, change.attempt);
  const results = yield* atomically([
    db
      .insert(entries)
      .values({ ...change.entry, requestId: request.id, number: nextNumber(before), at })
      .returning({ seq: entries.seq }),
    ...statements,
    ...outputStatements(moment, change.outputs),
    db
      .update(requests)
      .set({ ...set, state, attempt })
      .where(eq(requests.id, request.id)),
  ]);
  const [saved] = Arr.headNonEmpty(results);
  const { seq } = yield* Schema.decodeUnknownEffect(SavedEntry)(saved).pipe(Effect.orDie);
  return seq;
});

export type Decision<Services> = Readonly<{
  change: Change;
  allowed: Effect.Effect<void, Refused, Services>;
}>;

const isOvertaken = ({ _tag }: Readonly<EffectDrizzleQueryError | Refused>): boolean =>
  _tag === "EffectDrizzleQueryError";

export const changeRequest = <Services>(
  id: number,
  decide: (current: Current) => Effect.Effect<Decision<Services>, Refused, Services>,
): Effect.Effect<Changed, Refused, Database | Services> =>
  Effect.gen(function* change() {
    const before = yield* currentOf(id);
    const { change: decided, allowed } = yield* decide(before);
    const { state } = decided;
    if (isRepeated(before, decided)) {
      return { before, state, seq: Option.none() };
    }
    yield* allowed;
    const seq = yield* write(before, decided);
    return { before, state, seq: Option.some(seq) };
  }).pipe(
    Effect.retry({ while: isOvertaken, times: RETRIES }),
    Effect.catchTag("EffectDrizzleQueryError", Effect.die),
  );
