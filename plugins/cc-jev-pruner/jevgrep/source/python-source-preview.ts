import { Effect, Option } from "effect";

import type { Parsers } from "#jevgrep/parsers.ts";
import { previewMatches, pythonPreview, queryTokens } from "#jevgrep/python/index.ts";
import type { PythonPreview } from "#jevgrep/python/index.ts";
import type { Snapshot } from "#jevgrep/types.ts";

import { parsePython } from "./source.ts";

export const sampledPreview = (
  snapshot: Snapshot,
  query: string,
  budget: number,
): Effect.Effect<PythonPreview, never, Parsers> => {
  const tokens = queryTokens(query);
  return parsePython(snapshot.source, (root) => Option.some(previewMatches(root, tokens))).pipe(
    Effect.map((matches) =>
      pythonPreview(
        snapshot.source,
        budget,
        Option.getOrElse(matches, () => []),
      ),
    ),
  );
};
