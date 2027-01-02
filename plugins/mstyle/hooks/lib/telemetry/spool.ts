import { localStore } from "@r_masseater/node-repo/local-state";
import { Effect, Option, Schema } from "effect";
import { KeyValueStore } from "effect/persistence";
import { SqlClient, SqlSchema } from "effect/sql";

import type { Cursor } from "./cursor.ts";

/** @hime5 mstyle.hooks.lib.spool.nothing */
const NOTHING = 0;

/** @hime5 mstyle.hooks.lib.spool.cursor-schema */
const CursorSchema = Schema.Struct({ offset: Schema.Finite, sequence: Schema.Finite });

/** @hime5 mstyle.hooks.lib.spool.row */
const Row = Schema.Struct({ id: Schema.Finite, line: Schema.String });

/** @hime5 mstyle.hooks.lib.spool.session-request */
const SessionRequest = Schema.Struct({ session: Schema.String });

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

export type SpooledLine = typeof Row.Type;

/** @hime5 mstyle.hooks.lib.spool.stored */
const stored = localStore({ owner: "mstyle", name: "telemetry" });

/** @hime5 mstyle.hooks.lib.spool.spool */
const spool = SqlClient.SqlClient.pipe(
  Effect.tap(
    (sql) =>
      sql`CREATE TABLE IF NOT EXISTS spool (id INTEGER PRIMARY KEY, session TEXT NOT NULL, line TEXT NOT NULL)`,
  ),
);

/** @hime5 mstyle.hooks.lib.spool.cursors */
const cursors = KeyValueStore.KeyValueStore.pipe(
  Effect.map((store) => KeyValueStore.toSchemaStore(store, CursorSchema)),
);

/** @hime5 mstyle.hooks.lib.spool.start */
const START: Cursor = { offset: NOTHING, sequence: NOTHING };

const cursorKey = (session: string): string => `cursor\u0000${session}`;

/** @internal */
export const append = Effect.fn(
  function* append(session: string, line: unknown) {
    const text = yield* encodeJson(line);
    const sql = yield* spool;
    yield* sql`INSERT INTO spool ${sql.insert({ session, line: text })}`;
  },
  Effect.provide([stored]),
);

/** @internal */
export const readSpool = Effect.fn(
  function* readSpool(session: string) {
    const sql = yield* spool;
    const all = SqlSchema.findAll({
      Request: SessionRequest,
      Result: Row,
      execute: (request) =>
        sql`SELECT id, line FROM spool WHERE session = ${request.session} ORDER BY id`,
    });
    return yield* all({ session });
  },
  Effect.provide([stored]),
  Effect.tapError(Effect.logDebug),
  Effect.orElseSucceed((): readonly SpooledLine[] => []),
);

/** @internal */
export const dropSent = Effect.fn(
  function* dropSent(session: string, last: number) {
    const sql = yield* spool;
    yield* sql`DELETE FROM spool WHERE session = ${session} AND id <= ${last}`;
  },
  Effect.provide([stored]),
);

/** @internal */
export const readCursor = (session: string): Effect.Effect<Cursor> =>
  cursors.pipe(
    Effect.flatMap((kept) => kept.get(cursorKey(session))),
    Effect.provide([stored]),
    Effect.map(Option.getOrElse(() => START)),
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => START),
  );

/** @internal */
export const writeCursor = Effect.fn(
  function* writeCursor(session: string, cursor: Cursor) {
    const kept = yield* cursors;
    yield* kept.set(cursorKey(session), cursor);
  },
  Effect.provide([stored]),
);
