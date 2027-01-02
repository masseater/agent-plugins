import { MAX_CHUNKS, chunkOutput, diagnosticsOf, splitLongLines } from "./output-chunks.js";
import type { OutputChunk } from "./output-chunks.js";
import { classifyOutput, exceedsOutputThreshold, looksBinary } from "./output-classify.js";
import { minimumRetainedChars } from "./output-render.js";
import { outputStateOf } from "./output-requests.js";
import type { Scoring } from "./output-requests.js";
import { untrimmed } from "./output-types.js";
import type { TrimInput, TrimOptions, TrimResult } from "./output-types.js";
import { jsonText } from "./request.js";
import { estimateStateTokens } from "./tokens.js";
import { Result } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-output-prepare.max-history-tokens */
const MAX_HISTORY_TOKENS = 4000;
/** @hime5 cc-jev-pruner.hooks-output-prepare.few-chunks */
const FEW_CHUNKS = 2;
/** @hime5 cc-jev-pruner.hooks-output-prepare.halving */
const HALVING = 2;
/** @hime5 cc-jev-pruner.hooks-output-prepare.initial-count */
const INITIAL_COUNT = 0;

/** @hime5 cc-jev-pruner.hooks-output-prepare.lower-bound */
const LOWER_BOUND = 0;

/** @hime5 cc-jev-pruner.hooks-output-prepare.empty-size */
const EMPTY_SIZE = 0;

/** @hime5 cc-jev-pruner.hooks-output-prepare.prepared */
export interface Prepared {
  readonly chunks: readonly OutputChunk[];
  readonly scoring: Scoring;
}

const skipped = (input: TrimInput, options: TrimOptions): Result.Result<string, TrimResult> => {
  const keep = { output: input.output, chunks: INITIAL_COUNT, scores: [] };
  if (!exceedsOutputThreshold(input.output, options.minTokens)) {
    return Result.fail(untrimmed("below_threshold", keep));
  }
  if (looksBinary(input.output)) {
    return Result.fail(untrimmed("binary", keep));
  }
  if (classifyOutput(input.command, input.output) === "document") {
    return Result.fail(untrimmed("document", keep));
  }
  return Result.succeed(input.output);
};

const chunksOf = (input: TrimInput, options: TrimOptions): readonly OutputChunk[] => {
  const lineCount = splitLongLines(input.output).length;
  const perChunk = Math.max(options.chunkLines, Math.ceil(lineCount / MAX_CHUNKS));
  return chunkOutput(input.output, perChunk, Math.max(LOWER_BOUND, options.chunkChars));
};

const fitsBudget = (
  input: TrimInput,
  options: TrimOptions,
  chunks: readonly OutputChunk[],
): boolean => {
  if (options.maxChars <= EMPTY_SIZE) {
    return true;
  }
  const minimum = minimumRetainedChars({
    chunks,
    compact: options.compactMarkers,
    fullOutputPath: input.fullOutputPath,
    fixed: new Map(),
  });
  return minimum <= options.maxChars;
};

const scoringOf = (input: TrimInput): Scoring => ({
  command: input.command,
  goal: input.goal,
  category: classifyOutput(input.command, input.output),
  diagnosticsAndResults: diagnosticsOf(input.output),
});

export const prepare = (
  input: TrimInput,
  options: TrimOptions,
): Result.Result<Prepared, TrimResult> =>
  Result.flatMap(skipped(input, options), () => {
    const chunks = chunksOf(input, options);
    const keep = { output: input.output, chunks: chunks.length, scores: [] };
    if (chunks.length <= FEW_CHUNKS) {
      return Result.fail(untrimmed("few_chunks", keep));
    }
    if (!fitsBudget(input, options, chunks)) {
      return Result.fail(untrimmed("budget_unfit", keep));
    }
    return Result.succeed({ chunks, scoring: scoringOf(input) });
  });

export const historyTokens = (prepared: Prepared, maxStateTokens: number): number => {
  const state = outputStateOf(prepared.scoring, prepared.chunks, []);
  const outputTokens = estimateStateTokens(jsonText(state));
  const reserved = Math.min(outputTokens, Math.ceil(maxStateTokens / HALVING));
  return Math.min(MAX_HISTORY_TOKENS, maxStateTokens - reserved);
};
