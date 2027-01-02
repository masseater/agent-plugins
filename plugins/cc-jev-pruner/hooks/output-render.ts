import { chunkBoundary, joinPieces, linesOf, piecesIn, protectedLines } from "./output-chunks.js";
import type { OutputChunk, Piece } from "./output-chunks.js";
import { choose, onlyIf } from "./request.js";
import { Array as Arr, Number as Num, Option, String as Str, pipe } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-output-render.compact-header */
export const COMPACT_HEADER =
  "[fast-jev-output trimmed; retained lines verbatim; omissions marked]\n";
/** @hime5 cc-jev-pruner.hooks-output-render.lower-bound */
const LOWER_BOUND = 0;

/** @hime5 cc-jev-pruner.hooks-output-render.empty-size */
const EMPTY_SIZE = 0;

/** @hime5 cc-jev-pruner.hooks-output-render.initial-count */
const INITIAL_COUNT = 0;

/** @hime5 cc-jev-pruner.hooks-output-render.start-offset */
const START_OFFSET = 0;

/** @hime5 cc-jev-pruner.hooks-output-render.absent-amount */
const ABSENT_AMOUNT = 0;
/** @hime5 cc-jev-pruner.hooks-output-render.final-offset */
const FINAL_OFFSET = 1;

/** @hime5 cc-jev-pruner.hooks-output-render.step */
const STEP = 1;

/** @hime5 cc-jev-pruner.hooks-output-render.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 cc-jev-pruner.hooks-output-render.refined-chunk */
export interface RefinedChunk {
  readonly text: string;
  readonly keptLines: ReadonlySet<number>;
}

/** @hime5 cc-jev-pruner.hooks-output-render.rendering */
export interface Rendering {
  readonly chunks: readonly OutputChunk[];
  readonly kept: ReadonlySet<number>;
  readonly shrunk: ReadonlyMap<number, RefinedChunk>;
  readonly compact: boolean;
  readonly fullOutputPath: Option.Option<string>;
}

export const recoveryFooter = (path: Option.Option<string>): string =>
  Option.match(path, {
    onNone: () =>
      "\n\n[fast-jev-output not saved to disk; re-run the command if you need omitted lines]",
    onSome: (found) => `\n\n[fast-jev-output full output: ${found} (Read or grep it if needed)]`,
  });

const outputMarker = (run: readonly OutputChunk[], path: Option.Option<string>): string => {
  const lines = Num.sumAll(
    pipe(
      run,
      Arr.map((chunk) => chunk.lines),
    ),
  );
  const chars =
    Num.sumAll(
      pipe(
        run,
        Arr.map((chunk) => chunk.chars),
      ),
    ) + Math.max(LOWER_BOUND, run.length - FINAL_OFFSET);
  const where = Option.match(path, {
    onNone: () => "; not saved to disk, re-run the command if you need these lines",
    onSome: (found) => `; full output: ${found} (Read or grep it if needed)`,
  });
  return `[fast-jev-output trimmed ${String(lines)} lines (${String(chars)} chars)${where}]`;
};

const omittedMarker = (count: number): readonly string[] =>
  onlyIf(count > EMPTY_SIZE, `[${String(count)} lines omitted]`);

const keepsLine = (rendering: Rendering, index: number, at: number): boolean =>
  rendering.kept.has(index) &&
  Option.match(Option.fromUndefinedOr(rendering.shrunk.get(index)), {
    onNone: () => true,
    onSome: (refined) => refined.keptLines.has(at),
  });

const markerPieces = (texts: readonly string[]): readonly Piece[] =>
  pipe(
    texts,
    Arr.map((line) => ({ line, continues: false })),
  );

/** @hime5 cc-jev-pruner.hooks-output-render.compacting */
interface Compacting {
  readonly parts: readonly Piece[];
  readonly omitted: number;
  readonly previousKept: boolean;
}

/** @hime5 cc-jev-pruner.hooks-output-render.placed-line */
interface PlacedLine {
  readonly index: number;
  readonly at: number;
  readonly line: string;
  readonly continues: boolean;
}

const placedLines = (rendering: Rendering): readonly PlacedLine[] =>
  pipe(
    rendering.chunks,
    Arr.flatMap((chunk, index) =>
      pipe(
        piecesIn(chunk),
        Arr.map(({ line, continues }, at) => ({ index, at, line, continues })),
      ),
    ),
  );

const compactStep =
  (rendering: Rendering) =>
  (state: Compacting, placed: PlacedLine): Compacting => {
    if (!keepsLine(rendering, placed.index, placed.at)) {
      return { ...state, omitted: state.omitted + STEP, previousKept: false };
    }
    const kept = { line: placed.line, continues: state.previousKept && placed.continues };
    return {
      parts: [...state.parts, ...markerPieces(omittedMarker(state.omitted)), kept],
      omitted: INITIAL_COUNT,
      previousKept: true,
    };
  };

const compactBody = (rendering: Rendering): string => {
  const done = Arr.reduce(
    placedLines(rendering),
    { parts: [], omitted: INITIAL_COUNT, previousKept: false } satisfies Compacting,
    compactStep(rendering),
  );
  return joinPieces([...done.parts, ...markerPieces(omittedMarker(done.omitted))]);
};

const shownText = (rendering: Rendering, index: number, chunk: OutputChunk): string =>
  Option.match(Option.fromUndefinedOr(rendering.shrunk.get(index)), {
    onNone: () => joinPieces(piecesIn(chunk)),
    onSome: (refined) => refined.text,
  });

const continuesKept = (rendering: Rendering, index: number, chunk: OutputChunk): boolean =>
  chunk.continues.has(START_OFFSET) &&
  rendering.kept.has(index - ADJACENT_OFFSET) &&
  keepsLine(rendering, index, START_OFFSET) &&
  Option.exists(Arr.get(rendering.chunks, index - ADJACENT_OFFSET), (previous) =>
    keepsLine(rendering, index - ADJACENT_OFFSET, previous.lines - ADJACENT_OFFSET),
  );

const runMarker = (rendering: Rendering, run: readonly OutputChunk[]): readonly string[] =>
  onlyIf(Arr.isReadonlyArrayNonEmpty(run), outputMarker(run, rendering.fullOutputPath));

const markedBody = (rendering: Rendering): string => {
  const parts: Piece[] = [];
  let run: OutputChunk[] = [];
  for (const [index, chunk] of rendering.chunks.entries()) {
    if (rendering.kept.has(index)) {
      parts.push(...markerPieces(runMarker(rendering, run)), {
        line: shownText(rendering, index, chunk),
        continues: continuesKept(rendering, index, chunk),
      });
      run = [];
    } else {
      run.push(chunk);
    }
  }
  return joinPieces([...parts, ...markerPieces(runMarker(rendering, run))]);
};

export const renderOutput = (rendering: Rendering): string => {
  if (rendering.compact) {
    return `${COMPACT_HEADER}${compactBody(rendering)}${recoveryFooter(rendering.fullOutputPath)}`;
  }
  return markedBody(rendering);
};

/** @hime5 cc-jev-pruner.hooks-output-render.retaining */
export interface Retaining {
  readonly chunks: readonly OutputChunk[];
  readonly compact: boolean;
  readonly fullOutputPath: Option.Option<string>;
  readonly fixed: ReadonlyMap<number, ReadonlySet<number>>;
}

const retainedLines = (
  retaining: Retaining,
  index: number,
  chunk: OutputChunk,
): readonly number[] => {
  const lines = linesOf(chunk.text);
  const keep = Option.getOrElse(Option.fromUndefinedOr(retaining.fixed.get(index)), () =>
    protectedLines(lines, chunkBoundary(retaining.chunks, index)),
  );
  return pipe(
    Arr.fromIterable(keep),
    Arr.map((at) =>
      Arr.get(lines, at).pipe(
        Option.getOrElse(() => ""),
        Str.length,
      ),
    ),
  );
};

export const minimumRetainedChars = (retaining: Retaining): number => {
  const lengths = pipe(
    retaining.chunks,
    Arr.flatMap((chunk, index) => retainedLines(retaining, index, chunk)),
  );
  const footer = pipe(retaining.fullOutputPath, recoveryFooter, Str.length);
  const framing = choose(retaining.compact, Str.length(COMPACT_HEADER) + footer, ABSENT_AMOUNT);
  return Num.sumAll(lengths) + Math.max(LOWER_BOUND, lengths.length - FINAL_OFFSET) + framing;
};
