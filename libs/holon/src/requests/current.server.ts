import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { Array as Arr, Effect, Option, Predicate, pipe } from "effect";

import { attempts, entries, query, requests } from "#/store/index.server.ts";
import type { AttemptRow, Database, EntryRow, RequestRow } from "#/store/index.server.ts";

import { refused } from "./refused.ts";

/** @hime5 holon.requests.current.one-row */
const ONE_ROW = 1;

/** @hime5 holon.requests.current.current */
export type Current = Readonly<{
  request: RequestRow;
  attempt: Option.Option<AttemptRow>;
  latest: Option.Option<EntryRow>;
}>;

export const isHeld = ({ endedAt }: Readonly<AttemptRow>): boolean => Predicate.isNull(endedAt);

const latestEntry = (id: number): Effect.Effect<Option.Option<EntryRow>, never, Database> =>
  query((db) =>
    db
      .select()
      .from(entries)
      .where(eq(entries.requestId, id))
      .orderBy(desc(entries.number))
      .limit(ONE_ROW),
  ).pipe(Effect.map(Arr.head));

export const requestRows = Effect.fn(function* requestRows(ids: readonly number[]) {
  return yield* query((db) =>
    db
      .select()
      .from(requests)
      .leftJoin(
        attempts,
        and(eq(attempts.requestId, requests.id), eq(attempts.number, requests.attempt)),
      )
      .where(inArray(requests.id, [...ids]))
      .orderBy(asc(requests.id)),
  );
});

export const currentOf = Effect.fn(function* currentOf(id: number) {
  const latest = yield* latestEntry(id);
  const rows = yield* requestRows([id]);
  const found = yield* Effect.fromOption(Arr.head(rows)).pipe(
    Effect.mapError(() => refused(`No request has the id ${id}.`)),
  );
  return {
    request: found.requests,
    attempt: Option.fromNullishOr(found.attempts),
    latest,
  } satisfies Current;
});

export const holderOf = ({ attempt }: Current): Option.Option<AttemptRow> =>
  pipe(attempt, Option.filter(isHeld));

const placeOf = ({ url }: Readonly<AttemptRow>): string =>
  Option.match(Option.fromNullishOr(url), {
    onNone: () => "",
    onSome: (found) => ` at ${found}`,
  });

export const situation = (current: Current): string => {
  const { request } = current;
  const holder = Option.match(holderOf(current), {
    onNone: () => "Nobody holds it.",
    onSome: (held) => `"${held.member}" holds it${placeOf(held)} as attempt ${held.number}.`,
  });
  return `Request ${request.id} is ${request.state}. ${holder}`;
};
