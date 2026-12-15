import { Clock, Duration, Effect, Option, Schema, pipe } from "effect";
import { SqlClient, SqlSchema } from "effect/sql";

import { MessageStateSchema, emptyMessageState } from "./schema.ts";
import type { MessageState } from "./schema.ts";
import { readIn, writeIn } from "./store.ts";
import type { Store } from "./store.ts";

/** @hime5 plamo-ja.hooks.lib.messages.message-lifetime-days */
const MESSAGE_LIFETIME_DAYS = 1;
/** @hime5 plamo-ja.hooks.lib.messages.message-lifetime */
const MESSAGE_LIFETIME = Duration.days(MESSAGE_LIFETIME_DAYS);

/** @hime5 plamo-ja.hooks.lib.messages.message-json */
const MessageJson = Schema.fromJsonString(MessageStateSchema);
const encodeMessage = Schema.encodeEffect(MessageJson);

/** @hime5 plamo-ja.hooks.lib.messages.message-row */
const MessageRow = Schema.Struct({ state: MessageJson });

/** @hime5 plamo-ja.hooks.lib.messages.message-request */
const MessageRequest = Schema.Struct({ id: Schema.String });

/** @hime5 plamo-ja.hooks.lib.messages.table */
const TABLE = Effect.gen(function* table() {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, at INTEGER NOT NULL, state TEXT NOT NULL)`;
  return sql;
});

/** @internal */
export const readMessage = Effect.fn("readMessage")(function* readMessage(
  store: Store,
  messageId: string,
) {
  const read = Effect.gen(function* reading() {
    const sql = yield* TABLE;
    const one = SqlSchema.findOneOption({
      Request: MessageRequest,
      Result: MessageRow,
      execute: (request) => sql`SELECT state FROM messages WHERE id = ${request.id}`,
    });
    const row = yield* one({ id: messageId });
    return pipe(
      row,
      Option.map(({ state }) => state),
    );
  });
  const found = yield* readIn(store, read);
  return pipe(
    Option.flatten(found),
    Option.getOrElse(() => emptyMessageState),
  );
});

/** @internal */
export const writeMessage = Effect.fn("writeMessage")(function* writeMessage(
  store: Store,
  messageId: string,
  state: MessageState,
) {
  const text = yield* encodeMessage(state);
  const at = yield* Clock.currentTimeMillis;
  const written = Effect.gen(function* writing() {
    const sql = yield* TABLE;
    yield* sql`INSERT INTO messages ${sql.insert({ id: messageId, at, state: text })}
      ON CONFLICT (id) DO UPDATE SET at = excluded.at, state = excluded.state`;
  });
  yield* writeIn(store, written);
});

/** @internal */
export const pruneMessages = Effect.fn("pruneMessages")(function* pruneMessages(store: Store) {
  const now = yield* Clock.currentTimeMillis;
  const oldest = now - Duration.toMillis(MESSAGE_LIFETIME);
  const pruned = Effect.gen(function* pruning() {
    const sql = yield* TABLE;
    yield* sql`DELETE FROM messages WHERE at < ${oldest}`;
  });
  yield* readIn(store, pruned);
});
