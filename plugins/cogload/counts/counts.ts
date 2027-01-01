import { Array as Arr, Record as Rec, pipe } from "effect";

export const countsOf = (words: readonly string[]): Readonly<Record<string, number>> =>
  pipe(
    Arr.groupBy(words, (word) => word),
    Rec.map((group) => group.length),
  );
