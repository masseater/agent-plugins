import { Array as Arr, Option, Record as Rec, Schema, String as Str, pipe } from "effect";

import { GUARD_CATEGORIES } from "./guard-categories.ts";

const decodeStringArray = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Array(Schema.String)),
);

const expandLineEntries = (trimmed: string, splitComma: boolean): readonly string[] => {
  const lines = Str.split(trimmed, "\n");
  if (splitComma) {
    return pipe(lines, Arr.flatMap(Str.split(",")));
  }
  return lines;
};

/** @internal */
export const parseLineEntries = (raw: string, splitComma = false): readonly string[] => {
  const trimmed = Str.trim(raw);
  if (Str.isEmpty(trimmed)) {
    return [];
  }
  const asJson = decodeStringArray(trimmed);
  if (Option.isSome(asJson)) {
    return pipe(asJson.value, Arr.map(Str.trim), Arr.filter(Str.isNonEmpty));
  }
  return pipe(
    expandLineEntries(trimmed, splitComma),
    Arr.map(Str.trim),
    Arr.filter(Str.isNonEmpty),
  );
};

/** @internal */
export const formatGuardCategories = (categories: readonly string[]): string =>
  pipe(
    categories,
    Arr.map((code) =>
      Option.match(Rec.get(GUARD_CATEGORIES, code), {
        onNone: () => code,
        onSome: (label) => `${code}（${label}）`,
      }),
    ),
    Arr.join("、"),
  );
