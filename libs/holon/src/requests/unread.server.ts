import { and, asc, eq, gt, lt, max, ne } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { Array as Arr, Effect, Option, Struct, pipe } from "effect";

import { attempts, entries, members, query, requests } from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";

import { entryColumns } from "./view.server.ts";
import type { EntryView } from "./view.server.ts";

/** @hime5 holon.requests.unread.page */
const PAGE = { entries: 200, requests: 50, characters: 60_000 } as const;

/** @hime5 holon.requests.unread.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 holon.requests.unread.start-offset */
const START_OFFSET = 0;

/** @hime5 holon.requests.unread.nothing-read */
const NOTHING_READ = 0;

/** @hime5 holon.requests.unread.mailbox */
export type Mailbox = Readonly<{
  member: string;
  cursor: "repliesSeq" | "requestsSeq";
  addressed: SQL | undefined;
}>;

/** @hime5 holon.requests.unread.newest-seq */
const newestSeq = query((db) => db.select({ seq: max(entries.seq) }).from(entries)).pipe(
  Effect.map((rows) =>
    pipe(
      Arr.head(rows),
      Option.flatMap(({ seq }) => Option.fromNullishOr(seq)),
      Option.getOrElse(() => NOTHING_READ),
    ),
  ),
);

const savedCursor = Effect.fn(function* savedCursor({
  member,
  cursor,
}: Omit<Mailbox, "addressed">) {
  const rows = yield* query((db) =>
    db.select({ seq: members[cursor] }).from(members).where(eq(members.name, member)),
  );
  return Option.match(Arr.head(rows), {
    onNone: () => NOTHING_READ,
    onSome: Struct.get("seq"),
  });
});

const movedCursor = Effect.fn(function* movedCursor(
  { member, cursor }: Omit<Mailbox, "addressed">,
  after: number,
) {
  const newest = yield* newestSeq;
  const seq = Math.min(after, newest);
  yield* query((db) =>
    db
      .update(members)
      .set({ [cursor]: seq })
      .where(and(eq(members.name, member), lt(members[cursor], seq))),
  );
  return seq;
});

export const cursorAt = (
  mailbox: Omit<Mailbox, "addressed">,
  after: number | undefined,
): Effect.Effect<number, never, Database> =>
  Option.match(Option.fromUndefinedOr(after), {
    onNone: () => savedCursor(mailbox),
    onSome: (seq) => movedCursor(mailbox, seq),
  });

const fitting = (rows: readonly EntryView[]): readonly EntryView[] => {
  const seen = new Set<number>();
  return pipe(
    rows,
    Arr.take(PAGE.entries),
    Arr.mapAccum(NOTHING_READ, (before, entry, index) => {
      const characters = before + entry.text.length;
      seen.add(entry.requestId);
      const fits = characters <= PAGE.characters && seen.size <= PAGE.requests;
      return [characters, { entry, fits: index === START_OFFSET || fits }] as const;
    }),
    ([, marked]) => marked,
    Arr.takeWhile(({ fits }) => fits),
    Arr.map(({ entry }) => entry),
  );
};

export const unreadIn = Effect.fn(function* unreadIn(mailbox: Mailbox, after: number | undefined) {
  const from = yield* cursorAt(mailbox, after);
  const rows = yield* query((db) =>
    db
      .select(entryColumns)
      .from(entries)
      .innerJoin(requests, eq(requests.id, entries.requestId))
      .leftJoin(
        attempts,
        and(eq(attempts.requestId, requests.id), eq(attempts.number, requests.attempt)),
      )
      .where(
        and(
          gt(entries.seq, from),
          ne(entries.kind, "take"),
          ne(entries.author, mailbox.member),
          mailbox.addressed,
        ),
      )
      .orderBy(asc(entries.seq))
      .limit(PAGE.entries + ADJACENT_OFFSET),
  );
  const taken = fitting(rows);
  return {
    entries: taken,
    ids: pipe(taken, Arr.map(Struct.get("requestId")), Arr.dedupe),
    last: pipe(Arr.last(taken), Option.match({ onNone: () => from, onSome: Struct.get("seq") })),
    more: taken.length < rows.length,
  };
});
