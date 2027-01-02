import { Clock, Duration, Effect, Option, Schema } from "effect";
import { SqlClient, SqlSchema } from "effect/sql";

import { MessageStateSchema, emptyMessageState } from "./message-state.ts";
import type { MessageState } from "./message-state.ts";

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
export const readMessage = Effect.fn(function* readMessage(messageId: string) {
  const sql = yield* TABLE;
  const one = SqlSchema.findOneOption({
    Request: MessageRequest,
    Result: MessageRow,
    execute: (request) => sql`SELECT state FROM messages WHERE id = ${request.id}`,
  });
  const row = yield* one({ id: messageId });
  return Option.match(row, { onNone: () => emptyMessageState, onSome: ({ state }) => state });
});

/** @internal */
export const writeMessage = Effect.fn(function* writeMessage(
  messageId: string,
  state: MessageState,
) {
  const text = yield* encodeMessage(state);
  const at = yield* Clock.currentTimeMillis;
  const sql = yield* TABLE;
  yield* sql`INSERT INTO messages ${sql.insert({ id: messageId, at, state: text })}
    ON CONFLICT (id) DO UPDATE SET at = excluded.at, state = excluded.state`;
});

/** @internal */
export const pruneMessages = Effect.fn(function* pruneMessages() {
  const now = yield* Clock.currentTimeMillis;
  const oldest = now - Duration.toMillis(MESSAGE_LIFETIME);
  const sql = yield* TABLE;
  yield* sql`DELETE FROM messages WHERE at < ${oldest}`;
});
