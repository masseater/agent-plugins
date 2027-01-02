import type { localStore } from "@r_masseater/node-repo/local-state";
import { Array as Arr, Clock, Effect, Option, Record as Rec, Ref, Schema, pipe } from "effect";
import { SqlClient, SqlSchema } from "effect/sql";

import { choose } from "#hooks/index.ts";
import type { Tally } from "#jevgrep/types.ts";

import type { Answers } from "./provider-reply.ts";

/** @hime5 cc-jev-pruner.jevgrep-cache.day-ms */
const DAY_MS = 86_400_000;
/** @hime5 cc-jev-pruner.jevgrep-cache.ttl-days */
const TTL_DAYS = 7;
/** @hime5 cc-jev-pruner.jevgrep-cache.ttl-ms */
const TTL_MS = DAY_MS * TTL_DAYS;
/** @hime5 cc-jev-pruner.jevgrep-cache.absent-amount */
const ABSENT_AMOUNT = 0;
/** @hime5 cc-jev-pruner.jevgrep-cache.step */
const STEP = 1;

/** @hime5 cc-jev-pruner.jevgrep-cache.cache */
export interface Cache {
  readonly get: (key: string) => Effect.Effect<Option.Option<Answers>>;
  readonly put: (key: string, answers: Answers) => Effect.Effect<void>;
  readonly issues: Effect.Effect<readonly Tally[]>;
}

/** @hime5 cc-jev-pruner.jevgrep-cache.answers-json */
const AnswersJson = Schema.fromJsonString(Schema.Record(Schema.String, Schema.Finite));
const encodeAnswers = Schema.encodeEffect(AnswersJson);

/** @hime5 cc-jev-pruner.jevgrep-cache.entry-row */
const EntryRow = Schema.Struct({ created_at: Schema.Finite, answers: AnswersJson });

/** @hime5 cc-jev-pruner.jevgrep-cache.entry-request */
const EntryRequest = Schema.Struct({ key: Schema.String });

/** @hime5 cc-jev-pruner.jevgrep-cache.issues */
type Issues = Ref.Ref<Readonly<Record<string, number>>>;

const warned = (issues: Issues, kind: string): Effect.Effect<void> =>
  Ref.update(issues, (counts) => ({
    ...counts,
    [kind]: Option.getOrElse(Rec.get(counts, kind), () => ABSENT_AMOUNT) + STEP,
  }));

/** @hime5 cc-jev-pruner.jevgrep-cache.table */
const table = Effect.gen(function* tableOf() {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`CREATE TABLE IF NOT EXISTS entries (key TEXT PRIMARY KEY, created_at INTEGER NOT NULL, answers TEXT NOT NULL)`;
  return sql;
});

const readEntry = Effect.fn(function* readEntry(issues: Issues, key: string) {
  const sql = yield* table;
  const one = SqlSchema.findOneOption({
    Request: EntryRequest,
    Result: EntryRow,
    execute: (request) => sql`SELECT created_at, answers FROM entries WHERE key = ${request.key}`,
  });
  const now = yield* Clock.currentTimeMillis;
  const entry = yield* one({ key }).pipe(
    Effect.catchTag("SchemaError", () =>
      warned(issues, "cache_corrupt").pipe(Effect.as(Option.none<typeof EntryRow.Type>())),
    ),
  );
  return pipe(
    entry,
    Option.filter((found) => now - found.created_at <= TTL_MS),
    Option.map((found): Answers => found.answers),
  );
});

const writeEntry = Effect.fn(function* writeEntry(key: string, answers: Answers) {
  const sql = yield* table;
  const createdAt = yield* Clock.currentTimeMillis;
  const text = yield* encodeAnswers(answers);
  const row = { key, created_at: createdAt, answers: text };
  yield* sql`INSERT INTO entries ${sql.insert(row)}
    ON CONFLICT (key) DO UPDATE SET created_at = excluded.created_at, answers = excluded.answers`;
});

const pruneExpired = Effect.fn(function* pruneExpired() {
  const sql = yield* table;
  const now = yield* Clock.currentTimeMillis;
  yield* sql`DELETE FROM entries WHERE created_at < ${now - TTL_MS}`;
});

const tallies = (counts: Readonly<Record<string, number>>): readonly Tally[] =>
  pipe(
    Rec.toEntries(counts),
    Arr.map(([kind, count]) => ({ kind, count })),
  );

/** @internal */
export const makeCache = Effect.fn(function* makeCache(store: ReturnType<typeof localStore>) {
  const issues: Issues = yield* Ref.make<Readonly<Record<string, number>>>({});
  const ready = yield* pruneExpired().pipe(
    Effect.provide([store]),
    Effect.matchCause({ onFailure: () => false, onSuccess: () => true }),
  );
  yield* choose(ready, Effect.void, warned(issues, "cache_unavailable"));
  return {
    get: (key: string): Effect.Effect<Option.Option<Answers>> =>
      readEntry(issues, key).pipe(
        Effect.provide([store]),
        Effect.tapCause(Effect.logDebug),
        Effect.catchCause(() => Effect.succeedNone),
      ),
    put: (key: string, answers: Answers): Effect.Effect<void> =>
      writeEntry(key, answers).pipe(
        Effect.provide([store]),
        Effect.tapCause(Effect.logDebug),
        Effect.catchCause(() => warned(issues, "cache_unavailable")),
      ),
    issues: issues.pipe(Ref.get, Effect.map(tallies)),
  } satisfies Cache;
});
