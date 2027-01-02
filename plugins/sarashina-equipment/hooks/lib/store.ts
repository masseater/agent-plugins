import { localStore } from "@r_masseater/node-repo/local-state";
import { Array as Arr, Clock, Duration, Effect, Number as Num, Option, Schema, pipe } from "effect";
import { Digest } from "effect/crypto";
import { KeyValueStore } from "effect/persistence";
import { SqlClient, SqlSchema } from "effect/sql";
import type { SqlError } from "effect/sql";

import {
  DisplayStateSchema,
  GuardVerdictSchema,
  RewriteSchema,
  emptyDisplayState,
} from "./schema.ts";
import type { DisplayState, GuardVerdict, RewriteMode } from "./schema.ts";

/** @hime5 sarashina-equipment.hooks.lib.store.owner */
const OWNER = "sarashina-equipment";
/** @hime5 sarashina-equipment.hooks.lib.store.vector-dims */
export const VECTOR_DIMS = 256;
/** @hime5 sarashina-equipment.hooks.lib.store.ttl-days */
const TTL_DAYS = 1;
/** @hime5 sarashina-equipment.hooks.lib.store.ttl-duration */
const TTL_DURATION = Duration.days(TTL_DAYS);
/** @hime5 sarashina-equipment.hooks.lib.store.initial-count */
const INITIAL_COUNT = 0;

/** @hime5 sarashina-equipment.hooks.lib.store.empty-size */
const EMPTY_SIZE = 0;

/** @hime5 sarashina-equipment.hooks.lib.store.absent-amount */
const ABSENT_AMOUNT = 0;
/** @hime5 sarashina-equipment.hooks.lib.store.closest-match */
const CLOSEST_MATCH = 1;

/** @hime5 sarashina-equipment.hooks.lib.store.sequential */
const SEQUENTIAL = 1;

/**
 * @internal
 * @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.sessions-store
 */
export const sessionsStore = localStore({ owner: OWNER, name: "sessions" });
/**
 * @internal
 * @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.vectors-store
 */
export const vectorsStore = localStore({ owner: OWNER, name: "vectors" });
/**
 * @internal
 * @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.guard-cache-store
 */
export const guardCacheStore = localStore({ owner: OWNER, name: "guard-cache" });

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.message-json */
const MessageJson = Schema.fromJsonString(DisplayStateSchema);
const encodeMessage = Schema.encodeEffect(MessageJson);
/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.message-row */
const MessageRow = Schema.Struct({ state: MessageJson });
/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.id-request */
const IdRequest = Schema.Struct({ id: Schema.String });
/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.guard-json */
const GuardJson = Schema.fromJsonString(GuardVerdictSchema);
const encodeGuard = Schema.encodeEffect(GuardJson);
/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.guard-row */
const GuardRow = Schema.Struct({ verdict: GuardJson, at: Schema.Finite });
/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.hash-request */
const HashRequest = Schema.Struct({ hash: Schema.String });
/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.root-request */
const RootRequest = Schema.Struct({ root: Schema.String });
/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.digests */
const Digests = Schema.Array(Schema.String);
const encodeStrings = Schema.encodeEffect(Schema.fromJsonString(Schema.Array(Schema.String)));

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.vector-row */
const VectorRow = Schema.Struct({
  id: Schema.String,
  root: Schema.String,
  kind: Schema.String,
  name: Schema.String,
  directory: Schema.String,
  description: Schema.String,
  hash: Schema.String,
  vector: Schema.instanceOf(Uint8Array),
  updated_at: Schema.Finite,
});

/** @hime5 sarashina-equipment.hooks.lib.store.stored-vector */
export interface StoredVector {
  readonly id: string;
  readonly root: string;
  readonly kind: string;
  readonly name: string;
  readonly directory: string;
  readonly description: string;
  readonly hash: string;
  readonly vector: readonly number[];
  readonly updatedAt: number;
}

/** @hime5 sarashina-equipment.hooks.lib.store.vector-record */
export interface VectorRecord {
  readonly id: string;
  readonly root: string;
  readonly kind: string;
  readonly name: string;
  readonly directory: string;
  readonly description: string;
  readonly hash: string;
  readonly vector: readonly number[];
}

const sessionKey = (kind: string, sessionId: string): string => `${kind}\u0000${sessionId}`;

const schemaStore = <Codec extends Schema.Constraint>(
  schema: Codec,
): Effect.Effect<KeyValueStore.SchemaStore<Codec>, never, KeyValueStore.KeyValueStore> =>
  KeyValueStore.KeyValueStore.pipe(Effect.map((kvs) => KeyValueStore.toSchemaStore(kvs, schema)));

const sha256Text = Effect.fn(function* sha256Text(text: string) {
  const digest = yield* Digest.Digest;
  return yield* digest.digestHex(Digest.sha256, new TextEncoder().encode(text));
});

const textsDigest = Effect.fn(function* textsDigest(texts: readonly string[]) {
  const encoded = yield* Effect.orDie(encodeStrings(texts));
  return yield* sha256Text(encoded);
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.messages-table */
const MESSAGES_TABLE = Effect.gen(function* messagesTable() {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, at INTEGER NOT NULL, state TEXT NOT NULL)`;
  return sql;
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.vectors-table */
const VECTORS_TABLE = Effect.gen(function* vectorsTable() {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`CREATE TABLE IF NOT EXISTS workspace_vectors (
    id TEXT PRIMARY KEY,
    root TEXT NOT NULL,
    kind TEXT NOT NULL,
    name TEXT NOT NULL,
    directory TEXT NOT NULL,
    description TEXT NOT NULL,
    hash TEXT NOT NULL,
    vector BLOB NOT NULL,
    updated_at INTEGER NOT NULL
  )`;
  return sql;
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.store.guard-table */
const GUARD_TABLE = Effect.gen(function* guardTable() {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`CREATE TABLE IF NOT EXISTS guard_cache (hash TEXT PRIMARY KEY, verdict TEXT NOT NULL, at INTEGER NOT NULL)`;
  return sql;
});

const inTx = <Value, Failure, Requirements>(
  effect: Effect.Effect<Value, Failure, Requirements>,
): Effect.Effect<Value, Failure | SqlError.SqlError, Requirements | SqlClient.SqlClient> =>
  SqlClient.SqlClient.pipe(Effect.flatMap((sql) => sql.withTransaction(effect)));

/** @internal */
export const isDisplayOn = Effect.fn(function* isDisplayOn(sessionId: string, defaultOn: boolean) {
  const store = yield* schemaStore(Schema.Boolean);
  const found = yield* store.get(sessionKey("display_on", sessionId));
  return Option.getOrElse(found, () => defaultOn);
});

/** @internal */
export const setDisplayOn = Effect.fn(function* setDisplayOn(sessionId: string, enabled: boolean) {
  const store = yield* schemaStore(Schema.Boolean);
  yield* store.set(sessionKey("display_on", sessionId), enabled);
});

/** @internal */
export const rewriteMode = Effect.fn(function* rewriteMode(sessionId: string) {
  const store = yield* schemaStore(RewriteSchema);
  const found = yield* store.get(sessionKey("rewrite_mode", sessionId));
  return Option.getOrElse(found, (): RewriteMode => RewriteSchema.enums.unknown);
});

/** @internal */
export const setRewriteMode = Effect.fn(function* setRewriteMode(
  sessionId: string,
  mode: Exclude<RewriteMode, typeof RewriteSchema.enums.unknown>,
) {
  const store = yield* schemaStore(RewriteSchema);
  yield* store.set(sessionKey("rewrite_mode", sessionId), mode);
});

/** @internal */
export const markIssued = Effect.fn(function* markIssued(
  sessionId: string,
  texts: readonly string[],
) {
  const digest = yield* textsDigest(texts);
  const store = yield* schemaStore(Digests);
  const found = yield* store.get(sessionKey("issued", sessionId));
  const existing = Option.getOrElse(found, (): readonly string[] => []);
  yield* store.set(sessionKey("issued", sessionId), [...existing, digest]);
}, inTx);

/** @internal */
export const wasIssued = Effect.fn(function* wasIssued(
  sessionId: string,
  texts: readonly string[],
) {
  const digest = yield* textsDigest(texts);
  const store = yield* schemaStore(Digests);
  const existing = yield* store.get(sessionKey("issued", sessionId));
  return Option.exists(existing, Arr.contains(digest));
});

/** @internal */
export const readMessage = Effect.fn(function* readMessage(messageId: string) {
  const sql = yield* MESSAGES_TABLE;
  const query = SqlSchema.findOneOption({
    Request: IdRequest,
    Result: MessageRow,
    execute: (req) => sql`SELECT state FROM messages WHERE id = ${req.id}`,
  });
  const row = yield* query({ id: messageId });
  return Option.match(row, { onNone: () => emptyDisplayState, onSome: (found) => found.state });
});

/** @internal */
export const writeMessage = Effect.fn(function* writeMessage(
  messageId: string,
  state: DisplayState,
) {
  const encoded = yield* encodeMessage(state);
  const at = yield* Clock.currentTimeMillis;
  const sql = yield* MESSAGES_TABLE;
  yield* sql`INSERT INTO messages ${sql.insert({ id: messageId, at, state: encoded })}
    ON CONFLICT (id) DO UPDATE SET at = excluded.at, state = excluded.state`;
});

/** @internal */
export const pruneMessages = Effect.fn(function* pruneMessages() {
  const now = yield* Clock.currentTimeMillis;
  const cutoff = now - Duration.toMillis(TTL_DURATION);
  const sql = yield* MESSAGES_TABLE;
  yield* sql`DELETE FROM messages WHERE at < ${cutoff}`;
});

/** @internal */
export const truncateVector = (vector: readonly number[]): readonly number[] =>
  Arr.take(vector, VECTOR_DIMS);

const encodeVectorBytes = (vector: readonly number[]): Uint8Array => {
  const truncated = new Float32Array(truncateVector(vector));
  return new Uint8Array(truncated.buffer, truncated.byteOffset, truncated.byteLength);
};

const decodeVectorBytes = (bytes: Uint8Array): readonly number[] => {
  const copy = new Uint8Array(bytes);
  return [
    ...new Float32Array(
      copy.buffer,
      copy.byteOffset,
      copy.byteLength / Float32Array.BYTES_PER_ELEMENT,
    ),
  ];
};

const accumulateCosine = (
  left: readonly number[],
  right: readonly number[],
): { readonly dot: number; readonly normLeft: number; readonly normRight: number } => {
  const pairs = Arr.zip(left, right);
  let dot = INITIAL_COUNT;
  let normLeft = INITIAL_COUNT;
  let normRight = INITIAL_COUNT;
  for (const [leftVal, rightVal] of pairs) {
    dot += leftVal * rightVal;
    normLeft += leftVal * leftVal;
    normRight += rightVal * rightVal;
  }
  return { dot, normLeft, normRight };
};

/** @internal */
export const cosineSimilarity = (left: readonly number[], right: readonly number[]): number => {
  const { dot, normLeft, normRight } = accumulateCosine(left, right);
  const denom = Math.sqrt(normLeft) * Math.sqrt(normRight);
  if (denom === EMPTY_SIZE) {
    return ABSENT_AMOUNT;
  }
  return Num.clamp(dot / denom, { minimum: -CLOSEST_MATCH, maximum: CLOSEST_MATCH });
};

/** @internal */
export const readVectorsForRoot = Effect.fn(function* readVectorsForRoot(root: string) {
  const sql = yield* VECTORS_TABLE;
  const query = SqlSchema.findAll({
    Request: RootRequest,
    Result: VectorRow,
    execute: (req) =>
      sql`SELECT id, root, kind, name, directory, description, hash, vector, updated_at
          FROM workspace_vectors WHERE root = ${req.root}`,
  });
  const rows = yield* query({ root });
  return pipe(
    rows,
    Arr.map((row): StoredVector => ({
      id: row.id,
      root: row.root,
      kind: row.kind,
      name: row.name,
      directory: row.directory,
      description: row.description,
      hash: row.hash,
      vector: decodeVectorBytes(row.vector),
      updatedAt: row.updated_at,
    })),
  );
});

/** @internal */
export const upsertVector = Effect.fn(function* upsertVector(record: VectorRecord) {
  const updatedAt = yield* Clock.currentTimeMillis;
  const vectorBytes = encodeVectorBytes(record.vector);
  const sql = yield* VECTORS_TABLE;
  yield* sql`INSERT INTO workspace_vectors
    (id, root, kind, name, directory, description, hash, vector, updated_at)
    VALUES (${record.id}, ${record.root}, ${record.kind}, ${record.name}, ${record.directory}, ${record.description}, ${record.hash}, ${vectorBytes}, ${updatedAt})
    ON CONFLICT (id) DO UPDATE SET
      kind = excluded.kind,
      name = excluded.name,
      directory = excluded.directory,
      description = excluded.description,
      hash = excluded.hash,
      vector = excluded.vector,
      updated_at = excluded.updated_at`;
});

/** @internal */
export const pruneRemovedVectors = Effect.fn(function* pruneRemovedVectors(
  root: string,
  keepIds: ReadonlySet<string>,
) {
  const sql = yield* VECTORS_TABLE;
  const rows = yield* readVectorsForRoot(root);
  const stale = pipe(
    rows,
    Arr.filter((row) => !keepIds.has(row.id)),
  );
  yield* Effect.forEach(stale, (row) => sql`DELETE FROM workspace_vectors WHERE id = ${row.id}`, {
    concurrency: SEQUENTIAL,
  });
});

/** @internal */
export const readGuardCache = Effect.fn(function* readGuardCache(text: string) {
  const hash = yield* sha256Text(text);
  const now = yield* Clock.currentTimeMillis;
  const cutoff = now - Duration.toMillis(TTL_DURATION);
  const sql = yield* GUARD_TABLE;
  const query = SqlSchema.findOneOption({
    Request: HashRequest,
    Result: GuardRow,
    execute: (req) => sql`SELECT verdict, at FROM guard_cache WHERE hash = ${req.hash}`,
  });
  const row = yield* query({ hash });
  return row.pipe(
    Option.filter((found) => found.at >= cutoff),
    Option.map((found) => found.verdict),
  );
});

/** @internal */
export const writeGuardCache = Effect.fn(function* writeGuardCache(
  text: string,
  verdict: GuardVerdict,
) {
  const hash = yield* sha256Text(text);
  const encoded = yield* encodeGuard(verdict);
  const at = yield* Clock.currentTimeMillis;
  const sql = yield* GUARD_TABLE;
  yield* sql`INSERT INTO guard_cache ${sql.insert({ hash, verdict: encoded, at })}
    ON CONFLICT (hash) DO UPDATE SET verdict = excluded.verdict, at = excluded.at`;
});

/** @internal */
export const pruneGuardCache = Effect.fn(function* pruneGuardCache() {
  const now = yield* Clock.currentTimeMillis;
  const cutoff = now - Duration.toMillis(TTL_DURATION);
  const sql = yield* GUARD_TABLE;
  yield* sql`DELETE FROM guard_cache WHERE at < ${cutoff}`;
});
