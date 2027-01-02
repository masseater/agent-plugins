import { Array as Arr, Effect, Option, Record as Rec, String as Str, pipe } from "effect";

import { jsonText } from "#hooks/index.ts";
import type { RelationAnchor } from "#jevgrep/evaluation/index.ts";
import { inspect } from "#jevgrep/source/index.ts";
import { byteLength } from "#jevgrep/text.ts";

import { withDirectoryContent } from "./directory-preview.ts";
import { discover, navigationAdmissions } from "./discover.ts";
import { sortedCandidates } from "./probe.ts";
import type { Scored } from "./probe.ts";
import { progressOf, snapshotAt } from "./retrieval-state.ts";
import type { Retrieval } from "./retrieval-state.ts";
import { RELEVANCE_BOUNDARY, score } from "./scoring.ts";

/** @hime5 cc-jev-pruner.jevgrep-anchor.smallest-count */
const SMALLEST_COUNT = 1;

/** @hime5 cc-jev-pruner.jevgrep-anchor.passed-count */
const PASSED_COUNT = 1;
/** @hime5 cc-jev-pruner.jevgrep-anchor.min-unit-bytes */
const MIN_UNIT_BYTES = 4;
/** @hime5 cc-jev-pruner.jevgrep-anchor.max-classes-bytes */
const MAX_CLASSES_BYTES = 4000;

const classesIn = Effect.fn(function* classesIn(retrieval: Retrieval, candidate: Scored) {
  const found = yield* snapshotAt(retrieval, candidate.path);
  if (Option.isNone(found)) {
    return [];
  }
  const size = byteLength(found.value.source);
  const inspection = yield* inspect(found.value, {
    maxParseBytes: Math.max(SMALLEST_COUNT, size),
    maxUnitBytes: Math.max(MIN_UNIT_BYTES, size),
  });
  return pipe(
    inspection.units,
    Arr.filter((unit) => Str.endsWith(".context")(unit.name)),
    Arr.flatMap((unit) => Arr.take(Str.split(".")(unit.name), PASSED_COUNT)),
    Arr.dedupe,
  );
});

const anchorFor = Effect.fn(function* anchorFor(retrieval: Retrieval, candidate: Scored) {
  const classes = yield* classesIn(retrieval, candidate);
  return pipe(
    Option.some({ path: candidate.path, classes }),
    Option.filter(
      (anchor: RelationAnchor) =>
        Arr.isReadonlyArrayNonEmpty(anchor.classes) &&
        byteLength(jsonText(anchor.classes)) < MAX_CLASSES_BYTES,
    ),
  );
});

export const findAnchor = Effect.fn(function* findAnchor(retrieval: Retrieval) {
  const progress = yield* progressOf(retrieval);
  const relevant = pipe(
    sortedCandidates(progress.candidates),
    Arr.takeWhile((candidate) => candidate.score > RELEVANCE_BOUNDARY),
  );
  for (const candidate of relevant) {
    const anchor = yield* anchorFor(retrieval, candidate);
    if (Option.isSome(anchor) || (yield* progressOf(retrieval)).stopped) {
      return anchor;
    }
  }
  return Option.none<RelationAnchor>();
});

export const anchorPass = Effect.fn(function* anchorPass(
  retrieval: Retrieval,
  anchor: RelationAnchor,
) {
  const progress = yield* progressOf(retrieval);
  const items = yield* Effect.forEach(
    Rec.values(progress.pruned),
    (item) =>
      Option.match(item.childPreview, {
        onNone: () => Effect.succeed(item),
        onSome: (preview) => withDirectoryContent(retrieval, item, preview),
      }),
    { concurrency: 1 },
  );
  const scored = yield* score(retrieval, items, Option.some(anchor));
  const seeds = pipe(
    navigationAdmissions(scored, (yield* progressOf(retrieval)).strongSeen).admitted,
    Arr.map((entry) => entry.item.path),
  );
  yield* discover({ retrieval, anchor: Option.some(anchor) }, seeds);
});

export const explore = Effect.fn(function* explore(retrieval: Retrieval) {
  yield* discover({ retrieval, anchor: Option.none() }, [""]);
  const anchor = yield* findAnchor(retrieval);
  const progress = yield* progressOf(retrieval);
  if (Option.isSome(anchor) && !progress.stopped) {
    yield* anchorPass(retrieval, anchor.value);
  }
});
