import {
  Array as Arr,
  Number as Num,
  Option,
  Order,
  Record as Rec,
  String as Str,
  pipe,
} from "effect";

import { countsOf } from "#/counts/index.ts";

/** @hime5 cogload.skill-reach.retrieval.shortest-word */
const SHORTEST_WORD = 2;
/** @hime5 cogload.skill-reach.retrieval.bigram-size */
const BIGRAM_SIZE = 2;
/** @hime5 cogload.skill-reach.retrieval.passed-count */
const PASSED_COUNT = 1;

/** @hime5 cogload.skill-reach.retrieval.nonzero-default */
const NONZERO_DEFAULT = 1;

/** @hime5 cogload.skill-reach.retrieval.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 cogload.skill-reach.retrieval.unit-amount */
const UNIT_AMOUNT = 1;
/** @hime5 cogload.skill-reach.retrieval.absent-amount */
const ABSENT_AMOUNT = 0;
/** @hime5 cogload.skill-reach.retrieval.cjk */
const CJK = /[぀-ヿ㐀-鿿]+/gu;
/** @hime5 cogload.skill-reach.retrieval.latin */
const LATIN = /[a-z0-9][a-z0-9-]*/gu;

/** @hime5 cogload.skill-reach.retrieval.weights */
export type Weights = Readonly<Record<string, number>>;

/** @hime5 cogload.skill-reach.retrieval.index */
export interface Index {
  readonly idf: Weights;
  readonly vectors: readonly Weights[];
}

const matches = (pattern: RegExp, text: string): readonly string[] =>
  pipe(
    Str.match(pattern)(text),
    Option.map((found) => Arr.fromIterable(found)),
    Option.getOrElse((): readonly string[] => []),
  );

const bigrams = (run: string): readonly string[] => {
  const chars = Arr.fromIterable(run);
  if (chars.length < BIGRAM_SIZE) {
    return [run];
  }
  return pipe(
    Arr.zip(chars, Arr.drop(chars, PASSED_COUNT)),
    Arr.map(([left, right]) => `${left}${right}`),
  );
};

export const tokensOf = (text: string): readonly string[] => {
  const lower = Str.toLowerCase(text);
  const words = pipe(
    matches(LATIN, lower),
    Arr.filter((word) => word.length >= SHORTEST_WORD),
  );
  const pairs = pipe(matches(CJK, lower), Arr.flatMap(bigrams));
  return [...words, ...pairs];
};

const valueIn = (record: Weights, key: string): number =>
  Option.getOrElse(Rec.get(record, key), () => ABSENT_AMOUNT);

const normalized = (weighted: Weights): Weights => {
  const squares = pipe(
    Rec.values(weighted),
    Arr.map((weight) => weight * weight),
  );
  const length = Math.sqrt(Num.sumAll(squares)) || NONZERO_DEFAULT;
  return pipe(
    weighted,
    Rec.map((weight) => weight / length),
  );
};

const weightOf = (counts: Weights, idf: Weights): Weights =>
  normalized(
    pipe(
      counts,
      Rec.map((count, token) => (ADJACENT_OFFSET + Math.log(count)) * valueIn(idf, token)),
    ),
  );

export const indexOf = (documents: readonly string[]): Index => {
  const counted = pipe(
    documents,
    Arr.map((document) => countsOf(tokensOf(document))),
  );
  const frequency = countsOf(pipe(counted, Arr.flatMap(Rec.keys)));
  const idf = pipe(
    frequency,
    Rec.map((count) => Math.log(ADJACENT_OFFSET + documents.length / count)),
  );
  const vectors = pipe(
    counted,
    Arr.map((counts) => weightOf(counts, idf)),
  );
  return { idf, vectors };
};

const cosine = (left: Weights, right: Weights): number =>
  Num.sumAll(
    pipe(
      Rec.toEntries(left),
      Arr.map(([token, weight]) => weight * valueIn(right, token)),
    ),
  );

export const scoresOf = (index: Index, query: string): readonly number[] => {
  const queryVector = weightOf(countsOf(tokensOf(query)), index.idf);
  return pipe(
    index.vectors,
    Arr.map((vector) => cosine(queryVector, vector)),
  );
};

const byScoreDescending = Order.flip(
  Order.mapInput(Order.Number, (scored: readonly [number, number]) => scored[UNIT_AMOUNT]),
);

const placesOf = (scores: readonly number[]): readonly number[] => {
  const order = pipe(
    scores,
    Arr.map((score, position) => [position, score] as const),
    Arr.sortBy(byScoreDescending),
    Arr.map(([position]) => position),
  );
  return pipe(
    scores,
    Arr.map((_score, position) =>
      pipe(
        Arr.findFirstIndex(order, (placed) => placed === position),
        Option.getOrElse(() => ABSENT_AMOUNT),
        Num.increment,
      ),
    ),
  );
};

export const rankOf = (query: string, documents: readonly string[]): readonly number[] => {
  const built = indexOf([query, ...documents]);
  const queryVector = Option.getOrElse(Arr.head(built.vectors), (): Weights => ({}));
  return placesOf(
    pipe(
      Arr.drop(built.vectors, PASSED_COUNT),
      Arr.map((vector) => cosine(queryVector, vector)),
    ),
  );
};
