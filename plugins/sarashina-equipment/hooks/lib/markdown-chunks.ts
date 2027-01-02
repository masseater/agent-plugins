import { Array as Arr, Effect, Option, Result, String as Str, pipe } from "effect";

import {
  NEWLINE,
  isSpaceChar,
  protectInlineTokens,
  restoreInlineTokens,
  segmentMarkdown,
} from "./markdown-syntax.ts";
import type { ChunkSegment, PlaceholderEntry } from "./markdown-syntax.ts";
import type { TranslateDirection } from "./schema.ts";
import { codePointsOf } from "./text-units.ts";

/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.max-translate-chars */
export const MAX_TRANSLATE_CHARS = 5000;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.start-offset */
const START_OFFSET = 0;

/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.empty-size */
const EMPTY_SIZE = 0;

/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.initial-count */
const INITIAL_COUNT = 0;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.step */
const STEP = 1;

/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.final-offset */
const FINAL_OFFSET = 1;

/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.number-base */
const NUMBER_BASE = 1;

/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.sequential */
const SEQUENTIAL = 1;
/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.sentence-enders */
const SENTENCE_ENDERS: ReadonlySet<string> = new Set([".", "!", "?", "。", "！", "？"]);

/** @hime5 sarashina-equipment.hooks.lib.markdown-chunks.rendered-markdown */
export interface RenderedMarkdown {
  readonly text: string;
  readonly fence: Option.Option<string>;
  readonly failed: readonly string[];
}

/** @internal */
export const codePointLength = (text: string): number => codePointsOf(text).length;

const tokenContainsOffset = (text: string, token: string, cut: number): boolean => {
  const found = Str.indexOf(token)(text);
  if (Option.isNone(found)) {
    return false;
  }
  const end = found.value + token.length;
  if (cut > found.value && cut < end) {
    return true;
  }
  return tokenContainsOffset(pipe(text, Str.slice(end)), token, cut - end);
};

const isInsideTokenRange = (
  text: string,
  cut: number,
  tokens: readonly PlaceholderEntry[],
): boolean =>
  pipe(
    tokens,
    Arr.some((entry) => tokenContainsOffset(text, entry.token, cut)),
  );

const retreatOutsideToken = (
  remaining: string,
  startCut: number,
  tokens: readonly PlaceholderEntry[],
): number => {
  let fallback = startCut;
  while (fallback > START_OFFSET && isInsideTokenRange(remaining, fallback, tokens)) {
    fallback -= STEP;
  }
  if (fallback === START_OFFSET) {
    return startCut;
  }
  return fallback;
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.markdown-chunks.break-scan */
interface BreakScan {
  readonly sentence: number;
  readonly space: number;
}

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.markdown-chunks.break-step */
interface BreakStep {
  readonly ch: string;
  readonly cut: number;
  readonly safe: boolean;
}

const updateBreakScan = (acc: BreakScan, step: BreakStep): BreakScan => {
  if (!step.safe) {
    return acc;
  }
  let { sentence, space } = acc;
  if (SENTENCE_ENDERS.has(step.ch)) {
    sentence = step.cut;
  }
  if (isSpaceChar(step.ch)) {
    space = step.cut;
  }
  return { sentence, space };
};

const scanBreakCandidates = (
  remaining: string,
  windowStr: string,
  tokens: readonly PlaceholderEntry[],
): BreakScan => {
  let acc: BreakScan = { sentence: -FINAL_OFFSET, space: -FINAL_OFFSET };
  for (let idx = START_OFFSET; idx < windowStr.length; idx += STEP) {
    const ch = Option.getOrElse(Option.fromUndefinedOr(windowStr[idx]), () => "");
    const cut = idx + NUMBER_BASE;
    acc = updateBreakScan(acc, { ch, cut, safe: !isInsideTokenRange(remaining, cut, tokens) });
  }
  return acc;
};

const findBestCut = (
  remaining: string,
  windowStr: string,
  tokens: readonly PlaceholderEntry[],
): number => {
  const best = scanBreakCandidates(remaining, windowStr, tokens);
  if (best.sentence > EMPTY_SIZE) {
    return best.sentence;
  }
  if (best.space > EMPTY_SIZE) {
    return best.space;
  }
  return retreatOutsideToken(remaining, windowStr.length, tokens);
};

const sliceNextChunk = (
  remaining: string,
  maxCodePoints: number,
  tokens: readonly PlaceholderEntry[],
): { readonly chunk: string; readonly rest: string } => {
  const windowStr = Arr.join(Arr.take(codePointsOf(remaining), maxCodePoints), "");
  const cut = findBestCut(remaining, windowStr, tokens);
  return {
    chunk: pipe(remaining, Str.slice(START_OFFSET, cut)),
    rest: pipe(remaining, Str.slice(cut)),
  };
};

const collectSplitChunks = (
  text: string,
  maxCodePoints: number,
  tokens: readonly PlaceholderEntry[],
): readonly string[] => {
  const chunks: string[] = [];
  let remaining = text;
  while (codePointLength(remaining) > maxCodePoints) {
    const next = sliceNextChunk(remaining, maxCodePoints, tokens);
    chunks.push(next.chunk);
    remaining = next.rest;
  }
  if (Str.isNonEmpty(remaining)) {
    chunks.push(remaining);
  }
  return chunks;
};

/** @internal */
export const splitOversizedText = (
  text: string,
  maxCodePoints: number,
  tokens: readonly PlaceholderEntry[] = [],
): readonly string[] => {
  if (codePointLength(text) <= maxCodePoints) {
    return [text];
  }
  return collectSplitChunks(text, maxCodePoints, tokens);
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.markdown-chunks.batch-accumulator */
interface BatchAccumulator {
  readonly batches: readonly (readonly string[])[];
  readonly current: readonly string[];
  readonly currentLen: number;
}

const pushBatchItem = (
  acc: BatchAccumulator,
  item: string,
  maxCodePoints: number,
): BatchAccumulator => {
  const itemLen = codePointLength(item);
  let added = itemLen;
  if (acc.current.length > EMPTY_SIZE) {
    added = itemLen + ADJACENT_OFFSET;
  }
  if (acc.current.length > EMPTY_SIZE && acc.currentLen + added > maxCodePoints) {
    return { batches: [...acc.batches, acc.current], current: [item], currentLen: itemLen };
  }
  return {
    batches: acc.batches,
    current: [...acc.current, item],
    currentLen: acc.currentLen + added,
  };
};

/** @internal */
export const packTranslationBatches = (
  items: readonly string[],
  maxCodePoints: number = MAX_TRANSLATE_CHARS,
): readonly (readonly string[])[] => {
  let acc: BatchAccumulator = { batches: [], current: [], currentLen: INITIAL_COUNT };
  for (const item of items) {
    acc = pushBatchItem(acc, item, maxCodePoints);
  }
  if (acc.current.length > EMPTY_SIZE) {
    return [...acc.batches, acc.current];
  }
  return acc.batches;
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.markdown-chunks.protected-prose-item */
interface ProtectedProseItem {
  readonly idx: number;
  readonly body: string;
  readonly protected: ReturnType<typeof protectInlineTokens>;
}

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.markdown-chunks.translate-outcome */
interface TranslateOutcome {
  readonly entries: readonly (readonly [number, string])[];
  readonly failed: readonly string[];
}

const mergeOutcomes = (outcomes: readonly TranslateOutcome[]): TranslateOutcome => ({
  entries: pipe(
    outcomes,
    Arr.flatMap((item) => item.entries),
  ),
  failed: pipe(
    outcomes,
    Arr.flatMap((item) => item.failed),
  ),
});

const translateSingleUnit = Effect.fn(function* translateSingleUnit<Failure, Needs>(
  body: string,
  translateFn: (text: string) => Effect.Effect<string, Failure, Needs>,
  maxCodePoints: number,
): Effect.fn.Return<Option.Option<string>, never, Needs> {
  const protectedText = protectInlineTokens(body);
  const parts = splitOversizedText(protectedText.text, maxCodePoints, protectedText.entries);
  const translatedParts: string[] = [];
  for (const part of parts) {
    const result = yield* Effect.result(translateFn(part));
    if (Result.isFailure(result)) {
      return Option.none<string>();
    }
    translatedParts.push(result.success);
  }
  return restoreInlineTokens(Arr.join(translatedParts, ""), protectedText.entries);
});

const translateItemFallback = <Failure, Needs>(
  item: ProtectedProseItem,
  translateFn: (text: string) => Effect.Effect<string, Failure, Needs>,
  maxCodePoints: number,
): Effect.Effect<TranslateOutcome, never, Needs> =>
  translateSingleUnit(item.body, translateFn, maxCodePoints).pipe(
    Effect.map((outcome): TranslateOutcome =>
      Option.match(outcome, {
        onNone: () => ({ entries: [], failed: [item.body] }),
        onSome: (text) => ({ entries: [[item.idx, text]], failed: [] }),
      }),
    ),
  );

interface BatchJob<Failure, Needs> {
  readonly slice: readonly ProtectedProseItem[];
  readonly batch: readonly string[];
  readonly translateFn: (text: string) => Effect.Effect<string, Failure, Needs>;
  readonly maxCodePoints: number;
}

const processBatch = Effect.fn(function* processBatch<Failure, Needs>(
  job: BatchJob<Failure, Needs>,
): Effect.fn.Return<TranslateOutcome, never, Needs> {
  const batchResult = yield* Effect.result(job.translateFn(Arr.join(job.batch, NEWLINE)));
  if (Result.isSuccess(batchResult)) {
    const lines = Str.split(batchResult.success, NEWLINE);
    if (lines.length === job.slice.length) {
      const outcomes = yield* Effect.forEach(
        Arr.zip(job.slice, lines),
        ([item, line]) =>
          Option.match(restoreInlineTokens(line, item.protected.entries), {
            onNone: () => translateItemFallback(item, job.translateFn, job.maxCodePoints),
            onSome: (text) =>
              Effect.succeed<TranslateOutcome>({ entries: [[item.idx, text]], failed: [] }),
          }),
        { concurrency: SEQUENTIAL },
      );
      return mergeOutcomes(outcomes);
    }
  }
  const fallbacks = yield* Effect.forEach(
    job.slice,
    (item) => translateItemFallback(item, job.translateFn, job.maxCodePoints),
    { concurrency: SEQUENTIAL },
  );
  return mergeOutcomes(fallbacks);
});

const formatSegment = (
  seg: ChunkSegment,
  results: ReadonlyMap<number, string>,
  idx: number,
): string => {
  if (seg.kind === "raw") {
    return seg.content;
  }
  const body = Option.getOrElse(Option.fromUndefinedOr(results.get(idx)), () => seg.body);
  if (seg.hasNewline) {
    return `${seg.prefix}${body}${NEWLINE}`;
  }
  return `${seg.prefix}${body}`;
};

const runBatches = Effect.fn(function* runBatches<Failure, Needs>(
  batchable: readonly ProtectedProseItem[],
  translateFn: (text: string) => Effect.Effect<string, Failure, Needs>,
  maxCodePoints: number,
): Effect.fn.Return<TranslateOutcome, never, Needs> {
  const packed = packTranslationBatches(
    pipe(
      batchable,
      Arr.map((item) => item.protected.text),
    ),
    maxCodePoints,
  );
  const outcomes: TranslateOutcome[] = [];
  let cursor = START_OFFSET;
  for (const batch of packed) {
    const slice = batchable.slice(cursor, cursor + batch.length);
    cursor += batch.length;
    const outcome = yield* processBatch({ slice, batch, translateFn, maxCodePoints });
    outcomes.push(outcome);
  }
  return mergeOutcomes(outcomes);
});

const runAllProse = Effect.fn(function* runAllProse<Failure, Needs>(
  items: readonly ProtectedProseItem[],
  translateFn: (text: string) => Effect.Effect<string, Failure, Needs>,
  maxCodePoints: number,
): Effect.fn.Return<TranslateOutcome, never, Needs> {
  const batchable = pipe(
    items,
    Arr.filter((item) => codePointLength(item.protected.text) <= maxCodePoints),
  );
  const oversized = pipe(
    items,
    Arr.filter((item) => codePointLength(item.protected.text) > maxCodePoints),
  );
  const batchOut = yield* runBatches(batchable, translateFn, maxCodePoints);
  const oversizedOut = yield* Effect.forEach(
    oversized,
    (item) => translateItemFallback(item, translateFn, maxCodePoints),
    { concurrency: SEQUENTIAL },
  );
  return mergeOutcomes([batchOut, ...oversizedOut]);
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.markdown-chunks.translate-markdown-options */
interface TranslateMarkdownOptions {
  readonly initialFence: Option.Option<string>;
  readonly direction: TranslateDirection;
}

/** @internal */
export const translateMarkdown = Effect.fn(function* translateMarkdown<Failure, Needs>(
  input: string,
  options: TranslateMarkdownOptions,
  translateFn: (text: string) => Effect.Effect<string, Failure, Needs>,
): Effect.fn.Return<RenderedMarkdown, never, Needs> {
  const { segments, fence } = segmentMarkdown(input, options.initialFence, options.direction);
  const protectedItems: readonly ProtectedProseItem[] = pipe(
    segments,
    Arr.flatMap((seg, idx) => {
      if (seg.kind === "prose") {
        return [{ idx, body: seg.body, protected: protectInlineTokens(seg.body) }];
      }
      return [];
    }),
  );
  const outcome = yield* runAllProse(protectedItems, translateFn, MAX_TRANSLATE_CHARS);
  const results = new Map<number, string>(outcome.entries);
  const text = pipe(
    segments,
    Arr.map((seg, idx) => formatSegment(seg, results, idx)),
    Arr.join(""),
  );
  return { text, fence, failed: outcome.failed };
});
