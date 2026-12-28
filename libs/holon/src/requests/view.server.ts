import { asc, inArray } from "drizzle-orm";
import { Array as Arr, Effect, Option, String as Str, pipe } from "effect";

import type { Entry, Request } from "#/contract/index.ts";
import { entries, outputs, query } from "#/store/index.server.ts";
import type { AttemptRow, Database, RequestRow } from "#/store/index.server.ts";

import { isHeld, requestRows } from "./current.server.ts";

type View = typeof Request.Type;

export type EntryView = typeof Entry.Type;

/** @hime5 holon.requests.view.preview-length */
const PREVIEW_LENGTH = 200;

/** @hime5 holon.requests.view.start */
const START = 0;

/** @hime5 holon.requests.view.entry-columns */
export const entryColumns = {
  seq: entries.seq,
  requestId: entries.requestId,
  kind: entries.kind,
  by: entries.author,
  text: entries.text,
  at: entries.at,
};

export const preview = (text: string): string => {
  if (text.length <= PREVIEW_LENGTH) {
    return text;
  }
  return `${pipe(text, Str.slice(START, PREVIEW_LENGTH))}…`;
};

/** @hime5 holon.requests.view.row */
type Row = Readonly<{ requests: RequestRow; attempts: AttemptRow | null }>;

const viewOf =
  (
    text: (row: RequestRow) => string,
    found: readonly EntryView[],
    urls: ReadonlyMap<number, readonly string[]>,
  ) =>
  ({ requests: request, attempts: attempt }: Row): View => {
    const { id, director, directorUrl, project, role, member, state, createdAt } = request;
    const current = Option.fromNullishOr(attempt);
    return {
      id,
      director,
      directorUrl,
      project,
      role,
      member,
      holder: pipe(
        current,
        Option.filter(isHeld),
        Option.map((held) => held.member),
        Option.getOrNull,
      ),
      state,
      text: text(request),
      outputs: urls.get(id) ?? [],
      entries: pipe(
        found,
        Arr.filter(({ requestId }) => requestId === id),
      ),
      attempt: request.attempt,
      createdAt,
      lastReportAt: pipe(
        current,
        Option.map(({ reportedAt }) => reportedAt),
        Option.getOrNull,
      ),
    };
  };

const outputsOf = (
  ids: readonly number[],
): Effect.Effect<ReadonlyMap<number, readonly string[]>, never, Database> =>
  query((db) =>
    db
      .select({ requestId: outputs.requestId, url: outputs.url })
      .from(outputs)
      .where(inArray(outputs.requestId, [...ids]))
      .orderBy(asc(outputs.at), asc(outputs.url)),
  ).pipe(
    Effect.map(
      (rows) =>
        new Map(
          pipe(
            ids,
            Arr.map((id) => [
              id,
              pipe(
                rows,
                Arr.filter(({ requestId }) => requestId === id),
                Arr.map(({ url }) => url),
              ),
            ]),
          ),
        ),
    ),
  );

const viewsWith = Effect.fn(function* viewsWith(
  ids: readonly number[],
  found: readonly EntryView[],
  text: (row: RequestRow) => string,
) {
  if (Arr.isReadonlyArrayEmpty(ids)) {
    return [];
  }
  const rows = yield* requestRows(ids);
  const urls = yield* outputsOf(ids);
  return pipe(rows, Arr.map(viewOf(text, found, urls)));
});

export const previewsOf = (
  ids: readonly number[],
  found: readonly EntryView[],
): Effect.Effect<readonly View[], never, Database> =>
  viewsWith(ids, found, (row) => preview(row.text));

export const fullViewsOf = Effect.fn(function* fullViewsOf(ids: readonly number[]) {
  const found = yield* query((db) =>
    db
      .select(entryColumns)
      .from(entries)
      .where(inArray(entries.requestId, [...ids]))
      .orderBy(asc(entries.seq)),
  );
  return yield* viewsWith(ids, found, (row) => row.text);
});
