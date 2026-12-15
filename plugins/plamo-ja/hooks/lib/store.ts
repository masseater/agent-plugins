import { withSqliteStore } from "@r_masseater/node-repo/sqlite-store";
import type { SqliteStore } from "@r_masseater/node-repo/sqlite-store";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Number as Num,
  Option,
  Path,
  Schema,
  pipe,
} from "effect";
import { Digest } from "effect/crypto";
import { KeyValueStore } from "effect/persistence";
import { SqlClient } from "effect/sql";
import type { SqlError } from "effect/sql";

import { TranslationPairSchema } from "./schema.ts";
import type { TranslationPair } from "./schema.ts";

/** @hime5 plamo-ja.hooks.lib.store.store-file */
const STORE_FILE = "plamo-ja.db";
/** @hime5 plamo-ja.hooks.lib.store.half */
const HALF = 2;
/** @hime5 plamo-ja.hooks.lib.store.none */
const NONE = 0;

/** @hime5 plamo-ja.hooks.lib.store.rewrite */
export const Rewrite = Schema.Enum({ unknown: "unknown", ok: "ok", refused: "refused" } as const);

export type RewriteMode = typeof Rewrite.Type;

/** @hime5 plamo-ja.hooks.lib.store.store */
export interface Store {
  readonly dataDir: string;
}

/** @hime5 plamo-ja.hooks.lib.store.pairs */
const Pairs = Schema.Array(TranslationPairSchema);
/** @hime5 plamo-ja.hooks.lib.store.digests */
const Digests = Schema.Array(Schema.String);
const encodeTexts = Schema.encodeEffect(Schema.fromJsonString(Schema.Array(Schema.String)));

const sizeOf = (pair: TranslationPair): number => pair.en.length + pair.ja.length;

const totalOf = (pairs: readonly TranslationPair[]): number =>
  Num.sumAll(
    pipe(
      pairs,
      Arr.map((pair) => sizeOf(pair)),
    ),
  );

const keptFrom = (pairs: readonly TranslationPair[], budget: number): number => {
  const [, remaining] = Arr.mapAccum(pairs, totalOf(pairs), (left, pair): [number, number] => [
    left - sizeOf(pair),
    left,
  ]);
  return pipe(
    Arr.append(remaining, NONE),
    Arr.findFirstIndex((left) => left <= budget / HALF),
    Option.getOrElse(() => pairs.length),
  );
};

export const trimmed = (
  pairs: readonly TranslationPair[],
  budget: number,
): Option.Option<readonly TranslationPair[]> => {
  if (totalOf(pairs) <= budget) {
    return Option.none();
  }
  return Option.some(Arr.drop(pairs, keptFrom(pairs, budget)));
};

const digestOf = Effect.fn("digestOf")(function* digestOf(texts: readonly string[]) {
  const digest = yield* Digest.Digest;
  const json = yield* Effect.orDie(encodeTexts(texts));
  return yield* digest.digestHex(Digest.sha256, new TextEncoder().encode(json));
});

/**
 * @hime5 plamo-ja.hooks.lib.store.store-error
 * @internal
 */
export type StoreError = KeyValueStore.KeyValueStoreError | SqlError.SqlError;

/**
 * @hime5 plamo-ja.hooks.lib.store.store-services
 * @internal
 */
export type StoreServices = FileSystem.FileSystem | Path.Path;

const storeFile = Effect.fn("storeFile")(function* storeFile(store: Store) {
  const path = yield* Path.Path;
  return path.join(store.dataDir, STORE_FILE);
});

/** @internal */
export const writeIn = <Value, Failure, Requirements>(
  store: Store,
  use: Effect.Effect<Value, Failure, Requirements>,
): Effect.Effect<
  Value,
  Failure | SqlError.SqlError | Effect.Error<ReturnType<FileSystem.FileSystem["makeDirectory"]>>,
  Exclude<Requirements, SqliteStore> | StoreServices
> =>
  Effect.gen(function* written() {
    const fs = yield* FileSystem.FileSystem;
    yield* fs.makeDirectory(store.dataDir, { recursive: true });
    const file = yield* storeFile(store);
    return yield* use.pipe(withSqliteStore({ file }));
  });

/** @internal */
export const readIn = <Value, Failure, Requirements>(
  store: Store,
  use: Effect.Effect<Value, Failure, Requirements>,
): Effect.Effect<
  Option.Option<Value>,
  Failure | SqlError.SqlError | Effect.Error<ReturnType<FileSystem.FileSystem["exists"]>>,
  Exclude<Requirements, SqliteStore> | StoreServices
> =>
  Effect.gen(function* read() {
    const fs = yield* FileSystem.FileSystem;
    const file = yield* storeFile(store);
    const stored = yield* fs.exists(file);
    if (!stored) {
      return Option.none();
    }
    return yield* use.pipe(withSqliteStore({ file }), Effect.asSome);
  });

const keyOf = (kind: string, sessionId: string): string => `${kind}\u0000${sessionId}`;

const storeOf = <Codec extends Schema.Constraint>(
  schema: Codec,
): Effect.Effect<KeyValueStore.SchemaStore<Codec>, never, KeyValueStore.KeyValueStore> =>
  Effect.gen(function* schemaStore() {
    const kvs = yield* KeyValueStore.KeyValueStore;
    return KeyValueStore.toSchemaStore(kvs, schema);
  });

/** @internal */
export const isOn = Effect.fn("isOn")(function* isOn(
  store: Store,
  sessionId: string,
  defaultOn: boolean,
) {
  const switches = storeOf(Schema.Boolean);
  const read = switches.pipe(Effect.flatMap((kept) => kept.get(keyOf("on", sessionId))));
  const switched = yield* readIn(store, read);
  return pipe(
    Option.flatten(switched),
    Option.getOrElse(() => defaultOn),
  );
});

/** @internal */
export const setOn = Effect.fn("setOn")(function* setOn(
  store: Store,
  sessionId: string,
  on: boolean,
) {
  const switches = storeOf(Schema.Boolean);
  yield* writeIn(
    store,
    switches.pipe(Effect.flatMap((kept) => kept.set(keyOf("on", sessionId), on))),
  );
});

/** @internal */
export const clearHistory = Effect.fn("clearHistory")(function* clearHistory(
  store: Store,
  sessionId: string,
) {
  const cleared = Effect.gen(function* clearing() {
    const kvs = yield* KeyValueStore.KeyValueStore;
    yield* kvs.remove(keyOf("history", sessionId));
    yield* kvs.remove(keyOf("issued", sessionId));
  });
  yield* readIn(store, cleared);
});

const pairsOf = Effect.fn("pairsOf")(function* pairsOf(sessionId: string) {
  const pairs = yield* storeOf(Pairs);
  const kept = yield* pairs.get(keyOf("history", sessionId));
  return Option.getOrElse(kept, (): readonly TranslationPair[] => []);
});

const inTransaction = <Value, Failure, Requirements>(
  use: Effect.Effect<Value, Failure, Requirements>,
): Effect.Effect<Value, Failure | SqlError.SqlError, Requirements | SqlClient.SqlClient> =>
  Effect.gen(function* transaction() {
    const sql = yield* SqlClient.SqlClient;
    return yield* sql.withTransaction(use);
  });

/** @internal */
export const appendHistory = Effect.fn("appendHistory")(function* appendHistory(
  store: Store,
  sessionId: string,
  pairs: readonly TranslationPair[],
) {
  if (Arr.isReadonlyArrayEmpty(pairs)) {
    return;
  }
  const appended = Effect.gen(function* appending() {
    const before = yield* pairsOf(sessionId);
    const kept = yield* storeOf(Pairs);
    yield* kept.set(keyOf("history", sessionId), [...before, ...pairs]);
  });
  yield* writeIn(store, inTransaction(appended));
});

/** @internal */
export const history = Effect.fn("history")(function* history(
  store: Store,
  sessionId: string,
  budget: number,
) {
  const trimmedHistory = Effect.gen(function* keeping() {
    const all = yield* pairsOf(sessionId);
    const left = trimmed(all, budget);
    if (Option.isNone(left)) {
      return all;
    }
    const kept = yield* storeOf(Pairs);
    yield* kept.set(keyOf("history", sessionId), left.value);
    return left.value;
  });
  const read = yield* readIn(store, inTransaction(trimmedHistory));
  return Option.getOrElse(read, (): readonly TranslationPair[] => []);
});

/** @internal */
export const markIssued = Effect.fn("markIssued")(function* markIssued(
  store: Store,
  sessionId: string,
  texts: readonly string[],
) {
  const digest = yield* digestOf(texts);
  const marked = Effect.gen(function* marking() {
    const digests = yield* storeOf(Digests);
    const before = yield* digests.get(keyOf("issued", sessionId));
    const issued = Option.getOrElse(before, (): readonly string[] => []);
    yield* digests.set(keyOf("issued", sessionId), [...issued, digest]);
  });
  yield* writeIn(store, inTransaction(marked));
});

/** @internal */
export const wasIssued = Effect.fn("wasIssued")(function* wasIssued(
  store: Store,
  sessionId: string,
  texts: readonly string[],
) {
  const digest = yield* digestOf(texts);
  const digests = storeOf(Digests);
  const read = digests.pipe(Effect.flatMap((kept) => kept.get(keyOf("issued", sessionId))));
  const issued = yield* readIn(store, read);
  return pipe(issued, Option.flatten, Option.exists(Arr.contains(digest)));
});

/** @internal */
export const rewriteMode = Effect.fn("rewriteMode")(function* rewriteMode(
  store: Store,
  sessionId: string,
) {
  const modes = storeOf(Rewrite);
  const read = modes.pipe(Effect.flatMap((kept) => kept.get(keyOf("rewrite", sessionId))));
  const mode = yield* readIn(store, read);
  return pipe(
    Option.flatten(mode),
    Option.getOrElse((): RewriteMode => Rewrite.enums.unknown),
  );
});

/** @internal */
export const setRewriteMode = Effect.fn("setRewriteMode")(function* setRewriteMode(
  store: Store,
  sessionId: string,
  mode: Exclude<RewriteMode, typeof Rewrite.enums.unknown>,
) {
  const modes = storeOf(Rewrite);
  yield* writeIn(
    store,
    modes.pipe(Effect.flatMap((kept) => kept.set(keyOf("rewrite", sessionId), mode))),
  );
});
