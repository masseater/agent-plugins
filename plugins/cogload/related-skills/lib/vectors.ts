import { dot } from "@r_masseater/quinvaro";
import {
  Array as Arr,
  Effect,
  Number as Num,
  Option,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { Digest } from "effect/crypto";
import { KeyValueStore } from "effect/persistence";

import { byScore } from "./bm25.ts";
import type { Hit } from "./bm25.ts";
import type { Skill } from "./docs.ts";
import { firstOfEachName } from "./suggest.ts";

/** @hime5 cogload.related-skills.lib.vectors.body-chars */
const BODY_CHARS = 1500;
/** @hime5 cogload.related-skills.lib.vectors.keywords-at */
const KEYWORDS_AT = 1;
/** @hime5 cogload.related-skills.lib.vectors.digits */
const DIGITS = 5;
/** @hime5 cogload.related-skills.lib.vectors.key-length */
const KEY_LENGTH = 32;
/** @hime5 cogload.related-skills.lib.vectors.absent-amount */
const ABSENT_AMOUNT = 0;

/** @hime5 cogload.related-skills.lib.vectors.head-index */
const HEAD_INDEX = 0;
/** @hime5 cogload.related-skills.lib.vectors.contrast-rank */
const CONTRAST_RANK = 2;

/** @hime5 cogload.related-skills.lib.vectors.semantic */
export const SEMANTIC = {
  limit: 3,
  strong: 0.72,
  minimum: 0.68,
  margin: 0.03,
  band: 0.02,
} as const;

export const documentOf = (skill: Skill): { title: string; text: string } => ({
  title: skill.name,
  text: Arr.join(
    Arr.filter(
      [skill.description, skill.keywords, Str.takeLeft(skill.body, BODY_CHARS)],
      (part, index) => index !== KEYWORDS_AT || Str.isNonEmpty(part),
    ),
    "\n",
  ),
});

export interface Keyed<Item extends Skill> {
  readonly item: Item;
  readonly key: string;
}

const keyOf = Effect.fn(function* keyOf(skill: Skill) {
  const digest = yield* Digest.Digest;
  const { title, text } = documentOf(skill);
  const bytes = new TextEncoder().encode(`${title}\n${text}`);
  const hex = yield* digest.digestHex(Digest.sha256, bytes);
  return Str.takeLeft(hex, KEY_LENGTH);
});

/** @internal */
export const keyed = <Item extends Skill>(
  skills: readonly Item[],
): Effect.Effect<readonly Keyed<Item>[], never, Digest.Digest> =>
  Effect.forEach(
    skills,
    (item) => keyOf(item).pipe(Effect.map((key): Keyed<Item> => ({ item, key }))),
    { concurrency: 1 },
  );

/** @hime5 cogload.related-skills.lib.vectors.vectors */
export type Vectors = ReadonlyMap<string, readonly number[]>;

/** @hime5 cogload.related-skills.lib.vectors.vector */
const Vector = Schema.Array(Schema.Finite);
/** @hime5 cogload.related-skills.lib.vectors.stored-vectors */
const StoredVectors = Schema.Record(Schema.String, Vector);

/** @hime5 cogload.related-skills.lib.vectors.key */
const KEY = "vectors";

/** @hime5 cogload.related-skills.lib.vectors.vector-store */
const vectorStore = Effect.gen(function* vectorStoreOf() {
  const kvs = yield* KeyValueStore.KeyValueStore;
  return KeyValueStore.toSchemaStore(kvs, StoredVectors);
});

/** @internal */
export const readVectors = Effect.fn(function* readVectors() {
  const store = yield* vectorStore;
  return yield* store.get(KEY).pipe(
    Effect.map(
      Option.match({
        onNone: (): Vectors => new Map(),
        onSome: (stored): Vectors => new Map(Rec.toEntries(stored)),
      }),
    ),
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed((): Vectors => new Map()),
  );
});

const rounded = (value: number): number => Num.round(value, DIGITS);

/** @internal */
export const writeVectors = Effect.fn(function* writeVectors(vectors: Vectors) {
  const store = yield* vectorStore;
  const stored = Rec.fromEntries(
    pipe(
      Arr.fromIterable(vectors),
      Arr.map(([key, vector]) => [key, pipe(vector, Arr.map(rounded))] as const),
    ),
  );
  yield* store.set(KEY, stored);
});

export const missing = <Item extends Skill>(
  skills: readonly Keyed<Item>[],
  vectors: Vectors,
): readonly Keyed<Item>[] =>
  pipe(
    skills,
    Arr.filter((skill) => !vectors.has(skill.key)),
  );

const scoreAt = (hits: readonly Hit<unknown>[], index: number): number =>
  pipe(
    Arr.get(hits, index),
    Option.map((hit) => hit.score),
    Option.getOrElse(() => ABSENT_AMOUNT),
  );

const isConfident = (top: number, third: number): boolean =>
  top >= SEMANTIC.strong || (top >= SEMANTIC.minimum && top - third >= SEMANTIC.margin);

export interface SemanticQuery<Item extends Skill> {
  readonly vector: readonly number[];
  readonly skip: (skill: Item) => boolean;
}

const hitOf = <Item extends Skill>(
  skill: Keyed<Item>,
  vectors: Vectors,
  query: readonly number[],
): Option.Option<Hit<Item>> =>
  pipe(
    Option.fromUndefinedOr(vectors.get(skill.key)),
    Option.map((vector): Hit<Item> => ({ item: skill.item, score: dot(query, vector) })),
  );

export const pickSemantic = <Item extends Skill>(
  skills: readonly Keyed<Item>[],
  vectors: Vectors,
  query: SemanticQuery<Item>,
): readonly Hit<Item>[] => {
  const ranked = pipe(
    skills,
    Arr.map((skill) => hitOf(skill, vectors, query.vector)),
    Arr.getSomes,
    Arr.sortBy(byScore),
    firstOfEachName,
  );
  const top = scoreAt(ranked, HEAD_INDEX);
  if (!isConfident(top, scoreAt(ranked, CONTRAST_RANK))) {
    return [];
  }
  return pipe(
    ranked,
    Arr.filter((hit) => hit.score >= top - SEMANTIC.band && !query.skip(hit.item)),
    Arr.take(SEMANTIC.limit),
  );
};
