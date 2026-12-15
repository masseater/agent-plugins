import { tmpdir } from "node:os";

import { withSqliteStore } from "@r_masseater/node-repo/sqlite-store";
import type { SqliteStore } from "@r_masseater/node-repo/sqlite-store";
import { Array as Arr, Effect, Option, Path, Schema, pipe } from "effect";
import { KeyValueStore } from "effect/persistence";
import { SqlClient, SqlSchema } from "effect/sql";
import type { SqlError } from "effect/sql";

import type { Cursor } from "./telemetry.ts";

/** @hime5 mstyle.hooks.lib.spool.store-file */
const STORE_FILE = "mstyle-telemetry.db";
/** @hime5 mstyle.hooks.lib.spool.nothing */
const NOTHING = 0;

/** @hime5 mstyle.hooks.lib.spool.cursor-schema */
const CursorSchema = Schema.Struct({ offset: Schema.Finite, sequence: Schema.Finite });

/** @hime5 mstyle.hooks.lib.spool.row */
const Row = Schema.Struct({ id: Schema.Finite, line: Schema.String });

/** @hime5 mstyle.hooks.lib.spool.session-request */
const SessionRequest = Schema.Struct({ session: Schema.String });

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

/**
 * @hime5 mstyle.hooks.lib.spool.spooled
 * @internal
 */
export interface Spooled {
  readonly text: string;
  readonly last: number;
}

/** @hime5 mstyle.hooks.lib.spool.empty */
const EMPTY: Spooled = { text: "", last: NOTHING };

const inStore = <Value, Failure, Requirements>(
  use: Effect.Effect<Value, Failure, Requirements>,
): Effect.Effect<
  Value,
  Failure | SqlError.SqlError,
  Exclude<Requirements, SqliteStore> | Path.Path
> =>
  Effect.gen(function* stored() {
    const path = yield* Path.Path;
    const file = path.join(tmpdir(), STORE_FILE);
    const sql = Effect.gen(function* prepared() {
      const client = yield* SqlClient.SqlClient;
      yield* client`CREATE TABLE IF NOT EXISTS spool (id INTEGER PRIMARY KEY, session TEXT NOT NULL, line TEXT NOT NULL)`;
      return yield* use;
    });
    return yield* sql.pipe(withSqliteStore({ file }));
  });

const cursorKey = (session: string): string => `cursor\u0000${session}`;

/** @internal */
export const append = Effect.fn("append")(function* append(session: string, line: unknown) {
  const text = yield* encodeJson(line);
  yield* inStore(
    Effect.gen(function* inserted() {
      const sql = yield* SqlClient.SqlClient;
      yield* sql`INSERT INTO spool ${sql.insert({ session, line: text })}`;
    }),
  );
});

const spooledOf = (rows: readonly (typeof Row.Type)[]): Spooled => ({
  text: pipe(
    rows,
    Arr.map(({ line }) => `${line}\n`),
    Arr.join(""),
  ),
  last: pipe(
    Arr.last(rows),
    Option.map(({ id }) => id),
    Option.getOrElse(() => NOTHING),
  ),
});

/** @internal */
export const readSpool = Effect.fn("readSpool")(function* readSpool(session: string) {
  return yield* inStore(
    Effect.gen(function* spooled() {
      const sql = yield* SqlClient.SqlClient;
      const all = SqlSchema.findAll({
        Request: SessionRequest,
        Result: Row,
        execute: (request) =>
          sql`SELECT id, line FROM spool WHERE session = ${request.session} ORDER BY id`,
      });
      const rows = yield* all({ session });
      return spooledOf(rows);
    }),
  ).pipe(Effect.orElseSucceed(() => EMPTY));
});

/** @internal */
export const dropSent = Effect.fn("dropSent")(function* dropSent(session: string, sent: Spooled) {
  yield* inStore(
    Effect.gen(function* dropped() {
      const sql = yield* SqlClient.SqlClient;
      yield* sql`DELETE FROM spool WHERE session = ${session} AND id <= ${sent.last}`;
    }),
  );
});

/** @internal */
export const readCursor = Effect.fn("readCursor")(function* readCursor(session: string) {
  return yield* inStore(
    Effect.gen(function* read() {
      const kvs = yield* KeyValueStore.KeyValueStore;
      const store = KeyValueStore.toSchemaStore(kvs, CursorSchema);
      return yield* store.get(cursorKey(session));
    }),
  ).pipe(
    Effect.map(Option.getOrElse((): Cursor => ({ offset: NOTHING, sequence: NOTHING }))),
    Effect.orElseSucceed((): Cursor => ({ offset: NOTHING, sequence: NOTHING })),
  );
});

/** @internal */
export const writeCursor = Effect.fn("writeCursor")(function* writeCursor(
  session: string,
  cursor: Cursor,
) {
  yield* inStore(
    Effect.gen(function* written() {
      const kvs = yield* KeyValueStore.KeyValueStore;
      const store = KeyValueStore.toSchemaStore(kvs, CursorSchema);
      yield* store.set(cursorKey(session), cursor);
    }),
  );
});
