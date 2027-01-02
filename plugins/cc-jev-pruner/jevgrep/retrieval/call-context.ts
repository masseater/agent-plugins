import { Array as Arr, Effect, Option, Order, pipe } from "effect";

import { foldLeft } from "#hooks/index.ts";
import { SOURCE_UNIT_BYTES, isPartial, whole } from "#jevgrep/excerpt/index.ts";
import type { Call } from "#jevgrep/python/index.ts";
import { MAX_PARSE_BYTES, callsOf, isPython } from "#jevgrep/source/index.ts";
import { byteLength, linesIn, sourceText } from "#jevgrep/text.ts";
import type { SourceText } from "#jevgrep/text.ts";
import type { CallLead, Excerpt, FileEvidence, Range, Snapshot } from "#jevgrep/types.ts";

/** @hime5 cc-jev-pruner.jevgrep-call-context.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 cc-jev-pruner.jevgrep-call-context.passed-count */
const PASSED_COUNT = 1;

/** @hime5 cc-jev-pruner.jevgrep-call-context.call-context */
export interface CallContext {
  readonly presentationExcerpts: readonly Excerpt[];
  readonly callLeads: readonly CallLead[];
}

const byLines: Order.Order<Range> = Order.combineAll([
  Order.mapInput(Order.Number, (range: Range) => range.startLine),
  Order.mapInput(Order.Number, (range: Range) => range.endLine),
]);

const joinedLines = (merged: readonly Range[], range: Range): readonly Range[] =>
  Option.match(Arr.last(merged), {
    onNone: () => [range],
    onSome: (last) => {
      if (range.startLine > last.endLine + ADJACENT_OFFSET) {
        return [...merged, range];
      }
      return [
        ...Arr.dropRight(merged, PASSED_COUNT),
        { startLine: last.startLine, endLine: Math.max(last.endLine, range.endLine) },
      ];
    },
  });

export const mergeLines = (ranges: readonly Range[]): readonly Range[] =>
  foldLeft(Arr.sortBy(byLines)(ranges), [], joinedLines);

export const shownExcerpts = (file: FileEvidence): readonly Excerpt[] =>
  Option.getOrElse(file.presentationExcerpts, () => file.excerpts);

export const wholeLinesShown = (snapshot: Snapshot, file: FileEvidence): boolean =>
  isPython(snapshot.path) &&
  byteLength(snapshot.source) <= MAX_PARSE_BYTES &&
  !file.sourceOmitted &&
  !pipe(
    shownExcerpts(file),
    Arr.some((excerpt) => isPartial(excerpt.range)),
  );

const lineRange = (range: Range): Range => ({
  startLine: range.startLine,
  endLine: range.endLine,
});

const shownRanges = (shown: readonly Excerpt[]): readonly Range[] =>
  pipe(
    shown,
    Arr.map((excerpt) => lineRange(excerpt.range)),
  );

const callRanges = (calls: readonly Call[]): readonly Range[] =>
  pipe(
    calls,
    Arr.flatMap((call) => [lineRange(call), call.ownerHeader]),
  );

const leadOf = (call: Call): CallLead => ({
  caller: call.caller,
  name: call.name,
  range: lineRange(call),
  unknownEarlierBases: call.unknownEarlierBases,
});

const contextOf = (
  text: SourceText,
  shown: readonly Excerpt[],
  kept: readonly Call[],
): CallContext => ({
  presentationExcerpts: pipe(
    mergeLines([...shownRanges(shown), ...callRanges(kept)]),
    Arr.map((range) => ({ range: whole(range), source: linesIn(text, range) })),
  ),
  callLeads: pipe(kept, Arr.map(leadOf)),
});

export const localCallContext = Effect.fn(function* localCallContext(
  snapshot: Snapshot,
  file: FileEvidence,
) {
  const selected = pipe(
    file.selected,
    Arr.filter((range) => !isPartial(range)),
  );
  if (!wholeLinesShown(snapshot, file) || !Arr.isReadonlyArrayNonEmpty(selected)) {
    return Option.none<CallContext>();
  }
  const text = sourceText(snapshot.source);
  const calls = yield* callsOf(snapshot, selected);
  const kept = pipe(
    calls,
    Arr.filter((call) => byteLength(linesIn(text, call)) <= SOURCE_UNIT_BYTES),
  );
  return pipe(
    Option.some(kept),
    Option.filter((found) => Arr.isReadonlyArrayNonEmpty(found)),
    Option.map((found) => contextOf(text, shownExcerpts(file), found)),
  );
});
