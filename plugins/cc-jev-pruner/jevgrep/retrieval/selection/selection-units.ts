import { Array as Arr, Effect, Option, pipe } from "effect";

import { choose } from "#hooks/index.ts";
import { SOURCE_UNIT_BYTES, splitSource } from "#jevgrep/excerpt/index.ts";
import type { SourceUnit } from "#jevgrep/excerpt/index.ts";
import { batchesWhile } from "#jevgrep/retrieval/batches.ts";
import { DEFAULT_BOUNDS, MAX_PARSE_BYTES, inspect } from "#jevgrep/source/index.ts";
import type { Inspection } from "#jevgrep/source/index.ts";
import { byteLength, lineAt, lineStart, linesIn, offsetAt, sourceText } from "#jevgrep/text.ts";
import type { SourceText } from "#jevgrep/text.ts";
import type { Snapshot } from "#jevgrep/types.ts";

import { WHOLE_FILE_CONTEXT_BYTES } from "./selection-context.ts";

/** @hime5 cc-jev-pruner.jevgrep-selection-units.final-offset */
const FINAL_OFFSET = 1;

/** @hime5 cc-jev-pruner.jevgrep-selection-units.adjacent-offset */
const ADJACENT_OFFSET = 1;
/** @hime5 cc-jev-pruner.jevgrep-selection-units.text-unit-bytes */
const TEXT_UNIT_BYTES = 3000;
/** @hime5 cc-jev-pruner.jevgrep-selection-units.block-lines */
const BLOCK_LINES = 16;
/** @hime5 cc-jev-pruner.jevgrep-selection-units.group-bytes */
const GROUP_BYTES = 42_000;
/** @hime5 cc-jev-pruner.jevgrep-selection-units.source-batch-size */
export const SOURCE_BATCH_SIZE = 128;

export const hasGiantLine = (text: SourceText): boolean =>
  pipe(
    text.lines,
    Arr.some((line) => byteLength(line) > SOURCE_UNIT_BYTES),
  );

const textSplit = (snapshot: Snapshot, text: SourceText): readonly SourceUnit[] =>
  pipe(
    splitSource(snapshot, TEXT_UNIT_BYTES),
    Arr.map((unit) => ({
      ...unit,
      range: {
        ...unit.range,
        endLine: lineAt(text, Math.max(unit.bytes.start, unit.bytes.end - FINAL_OFFSET)),
      },
    })),
  );

const blocksOf = (text: SourceText, unit: SourceUnit): readonly SourceUnit[] => {
  if (byteLength(linesIn(text, unit.range)) <= SOURCE_UNIT_BYTES) {
    return [unit];
  }
  const count = Math.ceil(
    (unit.range.endLine - unit.range.startLine + ADJACENT_OFFSET) / BLOCK_LINES,
  );
  return pipe(
    Arr.makeBy(count, (index) => unit.range.startLine + index * BLOCK_LINES),
    Arr.map((start) => {
      const end = Math.min(unit.range.endLine, start + BLOCK_LINES - ADJACENT_OFFSET);
      return {
        id: `${unit.name}:${String(start)}:${String(end)}`,
        name: unit.name,
        range: { startLine: start, endLine: end },
        bytes: { start: lineStart(text, start), end: offsetAt(text, end) },
        partial: true,
        ownerHeaders: [],
      };
    }),
  );
};

/** @hime5 cc-jev-pruner.jevgrep-selection-units.unit-source */
export interface UnitSource {
  readonly snapshot: Snapshot;
  readonly text: SourceText;
  readonly inspection: Inspection;
}

export const selectionUnits = (source: UnitSource): readonly SourceUnit[] => {
  if (hasGiantLine(source.text)) {
    return source.inspection.units;
  }
  const onlyText =
    source.inspection.mode === "text" ||
    pipe(
      source.inspection.units,
      Arr.every((unit) => unit.partial),
    );
  const units = choose(onlyText, textSplit(source.snapshot, source.text), source.inspection.units);
  return pipe(
    units,
    Arr.flatMap((unit) => blocksOf(source.text, unit)),
  );
};

const fits = (text: SourceText, group: readonly SourceUnit[], unit: SourceUnit): boolean =>
  group.length < SOURCE_BATCH_SIZE &&
  pipe(
    Arr.head(group),
    Option.match({
      onNone: () => true,
      onSome: (first) =>
        byteLength(
          linesIn(text, { startLine: first.range.startLine, endLine: unit.range.endLine }),
        ) <= GROUP_BYTES,
    }),
  );

export const groupsOf = (
  text: SourceText,
  units: readonly SourceUnit[],
): readonly Arr.NonEmptyReadonlyArray<SourceUnit>[] =>
  batchesWhile(units, (pending, unit) => fits(text, pending, unit));

export const inspectedUnits = Effect.fn(function* inspectedUnits(snapshot: Snapshot) {
  const text = sourceText(snapshot.source);
  const maxUnitBytes = choose(
    hasGiantLine(text),
    SOURCE_UNIT_BYTES,
    Math.max(SOURCE_UNIT_BYTES, text.bytes.length),
  );
  const inspection = yield* inspect(snapshot, { maxUnitBytes, maxParseBytes: MAX_PARSE_BYTES });
  return { text, inspection, units: selectionUnits({ snapshot, text, inspection }) };
});

export const probeLimit = (final: boolean): number =>
  choose(final, MAX_PARSE_BYTES, WHOLE_FILE_CONTEXT_BYTES);

export const unfitForProbe = Effect.fn(function* unfitForProbe(snapshot: Snapshot, final: boolean) {
  if (final || byteLength(snapshot.source) > WHOLE_FILE_CONTEXT_BYTES) {
    return byteLength(snapshot.source) > probeLimit(final);
  }
  const inspection = yield* inspect(snapshot, DEFAULT_BOUNDS);
  return inspection.units.length > SOURCE_BATCH_SIZE;
});
