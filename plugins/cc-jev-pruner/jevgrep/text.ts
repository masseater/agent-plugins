import { Array as Arr, Option, String as Str, pipe } from "effect";

import type { ByteSpan, Range } from "./types.ts";

/** @hime5 cc-jev-pruner.jevgrep-text.encoder */
const ENCODER = new TextEncoder();
/** @hime5 cc-jev-pruner.jevgrep-text.decoder */
const DECODER = new TextDecoder("utf-8");
/** @hime5 cc-jev-pruner.jevgrep-text.absent-amount */
const ABSENT_AMOUNT = 0;

/** @hime5 cc-jev-pruner.jevgrep-text.start-offset */
const START_OFFSET = 0;

/** @hime5 cc-jev-pruner.jevgrep-text.initial-count */
const INITIAL_COUNT = 0;
/** @hime5 cc-jev-pruner.jevgrep-text.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 cc-jev-pruner.jevgrep-text.step */
const STEP = 1;
/** @hime5 cc-jev-pruner.jevgrep-text.newline */
const NEWLINE = 10;
/** @hime5 cc-jev-pruner.jevgrep-text.continuation-first */
const CONTINUATION_FIRST = 128;
/** @hime5 cc-jev-pruner.jevgrep-text.continuation-end */
const CONTINUATION_END = 192;

export const bytesOf = (text: string): Uint8Array => ENCODER.encode(text);

export const byteLength = (text: string): number => bytesOf(text).length;

export const decoded = (bytes: Uint8Array): string => DECODER.decode(bytes);

export const isContinuation = (byte: number): boolean =>
  byte >= CONTINUATION_FIRST && byte < CONTINUATION_END;

export const byteAt = (bytes: Uint8Array, index: number): number =>
  Option.getOrElse(Option.fromUndefinedOr(bytes.at(index)), () => ABSENT_AMOUNT);

/** @hime5 cc-jev-pruner.jevgrep-text.source-text */
export interface SourceText {
  readonly source: string;
  readonly bytes: Uint8Array;
  readonly lines: readonly string[];
  readonly offsets: readonly number[];
}

export const linesOf = (source: string): readonly string[] => Str.split("\n")(source);

export const sourceText = (source: string): SourceText => {
  const lines = linesOf(source);
  const bytes = bytesOf(source);
  const offsets = [START_OFFSET];
  let offset = START_OFFSET;
  for (const line of lines) {
    offset = Math.min(bytes.length, offset + byteLength(line) + ADJACENT_OFFSET);
    offsets.push(offset);
  }
  return { source, bytes, lines, offsets };
};

export const offsetAt = (text: SourceText, index: number): number =>
  Option.getOrElse(Arr.get(text.offsets, index), () => text.bytes.length);

export const lineStart = (text: SourceText, line: number): number =>
  offsetAt(text, line - ADJACENT_OFFSET);

export const lineAt = (text: SourceText, byte: number): number => {
  let low = INITIAL_COUNT;
  let high = text.lines.length;
  while (low + ADJACENT_OFFSET < high) {
    const middle = Math.floor((low + high) / (ADJACENT_OFFSET + ADJACENT_OFFSET));
    if (offsetAt(text, middle) <= byte) {
      low = middle;
    } else {
      high = middle;
    }
  }
  return low + ADJACENT_OFFSET;
};

export const sliceBytes = (text: SourceText, span: ByteSpan): string =>
  decoded(text.bytes.subarray(span.start, span.end));

export const linesIn = (text: SourceText, range: Range): string =>
  pipe(
    text.lines,
    Arr.drop(range.startLine - ADJACENT_OFFSET),
    Arr.take(range.endLine - range.startLine + ADJACENT_OFFSET),
    Arr.join("\n"),
  );

/** @hime5 cc-jev-pruner.jevgrep-text.cut */
export interface Cut {
  readonly at: number;
  readonly floor: number;
}

export const backToCharacter = (bytes: Uint8Array, cut: Cut): number => {
  let position = cut.at;
  while (position > cut.floor && isContinuation(byteAt(bytes, position))) {
    position -= STEP;
  }
  return position;
};

export const lastNewline = (bytes: Uint8Array, span: ByteSpan): Option.Option<number> => {
  const found = bytes.subarray(span.start, span.end).lastIndexOf(NEWLINE);
  return Option.liftPredicate(found, (index) => index >= START_OFFSET);
};
