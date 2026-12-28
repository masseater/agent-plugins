import { Array as Arr, Option, Predicate, Record as Rec, Schema, pipe } from "effect";

const jsonIn = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Json));

/** @internal */
export const partsOf = (value: unknown): readonly unknown[] => {
  if (Predicate.isString(value)) {
    return pipe(jsonIn(value), Option.filter(Predicate.not(Predicate.isString)), Option.toArray);
  }
  if (Arr.isArray(value)) {
    return value;
  }
  if (Predicate.isObject(value)) {
    return Rec.values({ ...value });
  }
  return [];
};

/** @internal */
export const textIn = (value: unknown): string => {
  if (Predicate.isString(value)) {
    return value;
  }
  return pipe(partsOf(value), Arr.map(textIn), Arr.join("\n"));
};
