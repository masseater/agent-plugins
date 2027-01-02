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

import { tokenize } from "./tokenize.ts";

/** @hime5 cogload.related-skills.lib.bm25.k1 */
const K1 = 1.2;
/** @hime5 cogload.related-skills.lib.bm25.length-weight */
const LENGTH_WEIGHT = 0.75;
/** @hime5 cogload.related-skills.lib.bm25.smoothing */
const SMOOTHING = 1;

/** @hime5 cogload.related-skills.lib.bm25.nonzero-default */
const NONZERO_DEFAULT = 1;

/** @hime5 cogload.related-skills.lib.bm25.full-weight */
const FULL_WEIGHT = 1;

/** @hime5 cogload.related-skills.lib.bm25.adjacent-offset */
const ADJACENT_OFFSET = 1;
/** @hime5 cogload.related-skills.lib.bm25.document-smoothing */
const DOCUMENT_SMOOTHING = 0.5;
/** @hime5 cogload.related-skills.lib.bm25.absent-amount */
const ABSENT_AMOUNT = 0;

/** @hime5 cogload.related-skills.lib.bm25.empty-size */
const EMPTY_SIZE = 0;
/** @hime5 cogload.related-skills.lib.bm25.head-weight */
const HEAD_WEIGHT = 2;
/** @hime5 cogload.related-skills.lib.bm25.body-weight */
const BODY_WEIGHT = 1;

/** @hime5 cogload.related-skills.lib.bm25.field */
interface Field {
  readonly counts: Readonly<Record<string, number>>;
  readonly length: number;
}

/** @hime5 cogload.related-skills.lib.bm25.field-index */
interface FieldIndex {
  readonly docs: readonly Field[];
  readonly averageLength: number;
  readonly frequency: Readonly<Record<string, number>>;
}

const fieldOf = (text: string): Field => {
  const tokens = tokenize(text);
  return { counts: countsOf(tokens), length: tokens.length };
};

const averageOf = (docs: readonly Field[]): number => {
  if (Arr.isReadonlyArrayEmpty(docs)) {
    return ABSENT_AMOUNT;
  }
  return (
    Num.sumAll(
      pipe(
        docs,
        Arr.map((doc) => doc.length),
      ),
    ) / docs.length
  );
};

const indexOf = (texts: readonly string[]): FieldIndex => {
  const docs = pipe(texts, Arr.map(fieldOf));
  const frequency = pipe(
    docs,
    Arr.flatMap((doc) => Rec.keys(doc.counts)),
    countsOf,
  );
  return { docs, averageLength: averageOf(docs), frequency };
};

const countIn = (counts: Readonly<Record<string, number>>, term: string): number =>
  pipe(
    Rec.get(counts, term),
    Option.getOrElse(() => ABSENT_AMOUNT),
  );

const termScore = (index: FieldIndex, doc: Field, term: string): number => {
  const count = countIn(doc.counts, term);
  if (count === EMPTY_SIZE) {
    return ABSENT_AMOUNT;
  }
  const df = countIn(index.frequency, term);
  const idf = Math.log(
    SMOOTHING + (index.docs.length - df + DOCUMENT_SMOOTHING) / (df + DOCUMENT_SMOOTHING),
  );
  const average = index.averageLength || NONZERO_DEFAULT;
  const norm = FULL_WEIGHT - LENGTH_WEIGHT + (LENGTH_WEIGHT * doc.length) / average;
  return (idf * count * (K1 + ADJACENT_OFFSET)) / (count + K1 * norm);
};

const scoreField = (index: FieldIndex, position: number, terms: readonly string[]): number =>
  pipe(
    Arr.get(index.docs, position),
    Option.map((doc) =>
      Num.sumAll(
        pipe(
          terms,
          Arr.map((term) => termScore(index, doc, term)),
        ),
      ),
    ),
    Option.getOrElse(() => ABSENT_AMOUNT),
  );

/** @hime5 cogload.related-skills.lib.bm25.searchable */
export interface Searchable {
  readonly name: string;
  readonly description: string;
  readonly keywords: string;
  readonly body: string;
}

export interface Hit<Item> {
  readonly item: Item;
  readonly score: number;
}

export const byScore: Order.Order<Hit<unknown>> = Order.flip(
  Order.mapInput(Order.Number, (hit: Hit<unknown>) => hit.score),
);

const headOf = (item: Searchable): string =>
  `${Str.replaceAll("-", " ")(item.name)} ${item.description} ${item.keywords}`;

export const rank = <Item extends Searchable>(
  items: readonly Item[],
  query: string,
): readonly Hit<Item>[] => {
  const terms = Arr.dedupe(tokenize(query));
  if (Arr.isReadonlyArrayEmpty(terms)) {
    return [];
  }
  const heads = indexOf(pipe(items, Arr.map(headOf)));
  const bodies = indexOf(
    pipe(
      items,
      Arr.map((item) => item.body),
    ),
  );
  return pipe(
    items,
    Arr.map((item, position) => ({
      item,
      score:
        HEAD_WEIGHT * scoreField(heads, position, terms) +
        BODY_WEIGHT * scoreField(bodies, position, terms),
    })),
    Arr.filter((hit) => hit.score > EMPTY_SIZE),
    Arr.sortBy(byScore),
  );
};
