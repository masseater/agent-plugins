import { isProtectedLine } from "./bash-retention.js";
import { choose, onlyIf } from "./choose.js";
import { Array as Arr, Option, String as Str, pipe } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-output-chunks.max-chunks */
export const MAX_CHUNKS = 200;
/** @hime5 cc-jev-pruner.hooks-output-chunks.max-line-chars */
const MAX_LINE_CHARS = 2000;
/** @hime5 cc-jev-pruner.hooks-output-chunks.none */
const NONE = 0;
/** @hime5 cc-jev-pruner.hooks-output-chunks.one */
const ONE = 1;

/** @hime5 cc-jev-pruner.hooks-output-chunks.output-chunk */
export interface OutputChunk {
  readonly id: string;
  readonly text: string;
  readonly lines: number;
  readonly chars: number;
  readonly continues: ReadonlySet<number>;
}

/** @hime5 cc-jev-pruner.hooks-output-chunks.piece */
export interface Piece {
  readonly line: string;
  readonly continues: boolean;
}

/** @hime5 cc-jev-pruner.hooks-output-chunks.boundary */
export interface Boundary {
  readonly first: boolean;
  readonly last: boolean;
}

export const linesOf = (text: string): readonly string[] => Str.split("\n")(text);

const piecesOf = (line: string): readonly Piece[] => {
  if (Str.length(line) <= MAX_LINE_CHARS || isProtectedLine(line)) {
    return [{ line, continues: false }];
  }
  const pieces = Math.ceil(Str.length(line) / MAX_LINE_CHARS);
  return pipe(
    Arr.range(NONE, pieces - ONE),
    Arr.map((piece) => ({
      line: Str.slice(piece * MAX_LINE_CHARS, (piece + ONE) * MAX_LINE_CHARS)(line),
      continues: piece > NONE,
    })),
  );
};

export const splitLongLines = (output: string): readonly Piece[] =>
  pipe(
    linesOf(output),
    Arr.flatMap((line) => piecesOf(line)),
  );

export const joinPieces = (pieces: readonly Piece[]): string =>
  pipe(
    pieces,
    Arr.map(
      ({ line, continues }, index) => `${choose(index > NONE && !continues, "\n", "")}${line}`,
    ),
    Arr.join(""),
  );

/** @hime5 cc-jev-pruner.hooks-output-chunks.grouping */
interface Grouping {
  readonly lineLimit: number;
  readonly charLimit: number;
}

class Group {
  public readonly pieces: Piece[] = [];
  #chars = NONE;

  public admits(grouping: Grouping, piece: Piece): boolean {
    if (Arr.isReadonlyArrayEmpty(this.pieces)) {
      return true;
    }
    if (grouping.charLimit > NONE) {
      return this.#chars + ONE + Str.length(piece.line) <= grouping.charLimit;
    }
    return this.pieces.length < grouping.lineLimit;
  }

  public add(piece: Piece): void {
    this.#chars += Str.length(piece.line) + Number(Arr.isReadonlyArrayNonEmpty(this.pieces));
    this.pieces.push(piece);
  }
}

const groupLines = (
  pieces: readonly Piece[],
  grouping: Grouping,
): readonly (readonly Piece[])[] => {
  const groups: (readonly Piece[])[] = [];
  let current = new Group();
  for (const piece of pieces) {
    if (!current.admits(grouping, piece)) {
      groups.push(current.pieces);
      current = new Group();
    }
    current.add(piece);
  }
  return [...groups, ...onlyIf(Arr.isReadonlyArrayNonEmpty(current.pieces), current.pieces)];
};

const continuesOf = (pieces: readonly Piece[]): ReadonlySet<number> =>
  new Set(
    pipe(
      pieces,
      Arr.flatMap(({ continues }, at) => onlyIf(continues, at)),
    ),
  );

export const chunkOf = (prefix: string, index: number, lines: readonly string[]): OutputChunk => {
  const text = Arr.join(lines, "\n");
  return {
    id: `${prefix}${String(index + ONE)}`,
    text,
    lines: lines.length,
    chars: Str.length(text),
    continues: new Set(),
  };
};

const pieceChunkOf = (index: number, pieces: readonly Piece[]): OutputChunk => ({
  ...chunkOf(
    "c",
    index,
    pipe(
      pieces,
      Arr.map(({ line }) => line),
    ),
  ),
  continues: continuesOf(pieces),
});

export const piecesIn = (chunk: OutputChunk): readonly Piece[] =>
  pipe(
    linesOf(chunk.text),
    Arr.map((line, at) => ({ line, continues: chunk.continues.has(at) })),
  );

export const chunkOutput = (
  output: string,
  chunkLines: number,
  chunkChars: number,
): readonly OutputChunk[] => {
  const scaled = Math.max(chunkChars, Math.ceil(Str.length(output) / MAX_CHUNKS));
  const charLimit = choose(chunkChars > NONE, scaled, NONE);
  const groups = groupLines(splitLongLines(output), { lineLimit: chunkLines, charLimit });
  const merge = Math.max(ONE, Math.ceil(groups.length / MAX_CHUNKS));
  return pipe(
    groups,
    Arr.chunksOf(merge),
    Arr.map((merged, index) => pieceChunkOf(index, Arr.flatten(merged))),
  );
};

const edgeLine = (chunk: Option.Option<OutputChunk>, pick: "first" | "last"): string =>
  pipe(
    chunk,
    Option.flatMap((found) => {
      const lines = linesOf(found.text);
      if (pick === "first") {
        return Arr.head(lines);
      }
      return Arr.last(lines);
    }),
    Option.getOrElse(() => ""),
  );

export const chunkBoundary = (chunks: readonly OutputChunk[], index: number): Boundary => ({
  first: index === NONE || isProtectedLine(edgeLine(Arr.get(chunks, index - ONE), "last")),
  last:
    index === chunks.length - ONE ||
    isProtectedLine(edgeLine(Arr.get(chunks, index + ONE), "first")),
});

const neighbours = (index: number, count: number): readonly number[] =>
  Arr.range(Math.max(NONE, index - ONE), Math.min(count - ONE, index + ONE));

export const protectedLines = (
  lines: readonly string[],
  boundary: Boundary,
): ReadonlySet<number> => {
  const edges = [...onlyIf(boundary.first, NONE), ...onlyIf(boundary.last, lines.length - ONE)];
  const around = pipe(
    lines,
    Arr.flatMap((line, index) => {
      if (isProtectedLine(line)) {
        return neighbours(index, lines.length);
      }
      return [];
    }),
  );
  return new Set([...edges, ...around]);
};

export const diagnosticsOf = (output: string): readonly string[] =>
  Arr.dedupe(
    pipe(
      linesOf(output),
      Arr.filter((line) => isProtectedLine(line)),
    ),
  );
