import { Effect, Option } from "effect";

import type { Parsers } from "#jevgrep/parsers.ts";
import { neighborhood, pythonCalls } from "#jevgrep/python/index.ts";
import type { Call } from "#jevgrep/python/index.ts";
import { byteLength } from "#jevgrep/text.ts";
import type { Range, Snapshot } from "#jevgrep/types.ts";

import { isPython } from "./language-of.ts";
import { MAX_PARSE_BYTES, parsePython } from "./source.ts";

const parseable = (snapshot: Snapshot): boolean =>
  isPython(snapshot.path) && byteLength(snapshot.source) <= MAX_PARSE_BYTES;

export const neighborhoodOf = (
  snapshot: Snapshot,
  ranges: readonly Range[],
): Effect.Effect<readonly Range[], never, Parsers> => {
  if (!parseable(snapshot)) {
    return Effect.succeed([]);
  }
  return parsePython(snapshot.source, (root) => Option.some(neighborhood(root, ranges))).pipe(
    Effect.map(Option.getOrElse((): readonly Range[] => [])),
  );
};

export const callsOf = (
  snapshot: Snapshot,
  ranges: readonly Range[],
): Effect.Effect<readonly Call[], never, Parsers> => {
  if (!parseable(snapshot)) {
    return Effect.succeed([]);
  }
  return parsePython(snapshot.source, (root) =>
    Option.some(pythonCalls(root, snapshot.source, ranges)),
  ).pipe(Effect.map(Option.getOrElse((): readonly Call[] => [])));
};
