import { localStore } from "@r_masseater/node-repo/local-state";
import { Array as Arr, Effect, Number as Num, Option, Schema, pipe } from "effect";
import { Digest } from "effect/crypto";
import { KeyValueStore } from "effect/persistence";
import { SqlClient } from "effect/sql";
import type { SqlError } from "effect/sql";

import { TranslationPairSchema } from "./schema.ts";
import type { TranslationPair } from "./schema.ts";

/** @hime5 plamo-ja.hooks.lib.store.halving */
const HALVING = 2;
/** @hime5 plamo-ja.hooks.lib.store.absent-amount */
const ABSENT_AMOUNT = 0;

/** @hime5 plamo-ja.hooks.lib.store.rewrite */
export const Rewrite = Schema.Enum({ unknown: "unknown", ok: "ok", refused: "refused" } as const);

export type RewriteMode = typeof Rewrite.Type;

/**
 * @hime5 plamo-ja.hooks.lib.store.sessions
 * @internal
 */
export const sessions = localStore({ owner: "plamo-ja", name: "sessions" });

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
    Arr.append(remaining, ABSENT_AMOUNT),
    Arr.findFirstIndex((left) => left <= budget / HALVING),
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

const digestOf = Effect.fn(function* digestOf(texts: readonly string[]) {
  const digest = yield* Digest.Digest;
  const json = yield* Effect.orDie(encodeTexts(texts));
  return yield* digest.digestHex(Digest.sha256, new TextEncoder().encode(json));
});

const keyOf = (kind: string, sessionId: string): string => `${kind}\u0000${sessionId}`;

const storeOf = Effect.fn(function* storeOf<Codec extends Schema.Constraint>(
  schema: Codec,
): Effect.fn.Return<KeyValueStore.SchemaStore<Codec>, never, KeyValueStore.KeyValueStore> {
  const kvs = yield* KeyValueStore.KeyValueStore;
  return KeyValueStore.toSchemaStore(kvs, schema);
});

/** @internal */
export const isOn = Effect.fn(function* isOn(sessionId: string, defaultOn: boolean) {
  const switches = yield* storeOf(Schema.Boolean);
  const switched = yield* switches.get(keyOf("on", sessionId));
  return Option.getOrElse(switched, () => defaultOn);
});

/** @internal */
export const setOn = Effect.fn(function* setOn(sessionId: string, on: boolean) {
  const switches = yield* storeOf(Schema.Boolean);
  yield* switches.set(keyOf("on", sessionId), on);
});

/** @internal */
export const clearHistory = Effect.fn(function* clearHistory(sessionId: string) {
  const kvs = yield* KeyValueStore.KeyValueStore;
  yield* kvs.remove(keyOf("history", sessionId));
  yield* kvs.remove(keyOf("issued", sessionId));
});

const pairsOf = Effect.fn(function* pairsOf(sessionId: string) {
  const pairs = yield* storeOf(Pairs);
  const kept = yield* pairs.get(keyOf("history", sessionId));
  return Option.getOrElse(kept, (): readonly TranslationPair[] => []);
});

const inTransaction = <Value, Failure, Requirements>(
  use: Effect.Effect<Value, Failure, Requirements>,
): Effect.Effect<Value, Failure | SqlError.SqlError, Requirements | SqlClient.SqlClient> =>
  SqlClient.SqlClient.pipe(Effect.flatMap((sql) => sql.withTransaction(use)));

/** @internal */
export const appendHistory = Effect.fn(function* appendHistory(
  sessionId: string,
  pairs: readonly TranslationPair[],
) {
  const before = yield* pairsOf(sessionId);
  const kept = yield* storeOf(Pairs);
  yield* kept.set(keyOf("history", sessionId), [...before, ...pairs]);
}, inTransaction);

/** @internal */
export const history = Effect.fn(function* history(sessionId: string, budget: number) {
  const all = yield* pairsOf(sessionId);
  const left = trimmed(all, budget);
  if (Option.isNone(left)) {
    return all;
  }
  const kept = yield* storeOf(Pairs);
  yield* kept.set(keyOf("history", sessionId), left.value);
  return left.value;
}, inTransaction);

/** @internal */
export const markIssued = Effect.fn(function* markIssued(
  sessionId: string,
  texts: readonly string[],
) {
  const digest = yield* digestOf(texts);
  const digests = yield* storeOf(Digests);
  const before = yield* digests.get(keyOf("issued", sessionId));
  const issued = Option.getOrElse(before, (): readonly string[] => []);
  yield* digests.set(keyOf("issued", sessionId), [...issued, digest]);
}, inTransaction);

/** @internal */
export const wasIssued = Effect.fn(function* wasIssued(
  sessionId: string,
  texts: readonly string[],
) {
  const digest = yield* digestOf(texts);
  const digests = yield* storeOf(Digests);
  const issued = yield* digests.get(keyOf("issued", sessionId));
  return Option.exists(issued, Arr.contains(digest));
});

/** @internal */
export const rewriteMode = Effect.fn(function* rewriteMode(sessionId: string) {
  const modes = yield* storeOf(Rewrite);
  const mode = yield* modes.get(keyOf("rewrite", sessionId));
  return Option.getOrElse(mode, (): RewriteMode => Rewrite.enums.unknown);
});

/** @internal */
export const setRewriteMode = Effect.fn(function* setRewriteMode(
  sessionId: string,
  mode: Exclude<RewriteMode, typeof Rewrite.enums.unknown>,
) {
  const modes = yield* storeOf(Rewrite);
  yield* modes.set(keyOf("rewrite", sessionId), mode);
});
