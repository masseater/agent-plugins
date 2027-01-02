import { classifyInformation } from "./bash-retention.js";
import {
  commandSegments,
  hasCompoundChar,
  isBuildSegment,
  isSearchSegment,
} from "./output-classify-command.js";
import { looksStructured } from "./output-classify-markup.js";
import { estimateTokens } from "./vendor/_r_masseater/agent-effect-plugins-kit/history.js";
import { Array as Arr, Option, String as Str, pipe } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-output-classify.min-output-tokens */
export const MIN_OUTPUT_TOKENS = 10_000;
/** @hime5 cc-jev-pruner.hooks-output-classify.binary-sample-chars */
const BINARY_SAMPLE_CHARS = 4000;
/** @hime5 cc-jev-pruner.hooks-output-classify.binary-control-ratio */
const BINARY_CONTROL_RATIO = 0.05;
/** @hime5 cc-jev-pruner.hooks-output-classify.tab */
const TAB = 9;
/** @hime5 cc-jev-pruner.hooks-output-classify.carriage-return */
const CARRIAGE_RETURN = 13;
/** @hime5 cc-jev-pruner.hooks-output-classify.space */
const SPACE = 32;
/** @hime5 cc-jev-pruner.hooks-output-classify.delete */
const DELETE = 127;
/** @hime5 cc-jev-pruner.hooks-output-classify.start-offset */
const START_OFFSET = 0;

/** @hime5 cc-jev-pruner.hooks-output-classify.absent-amount */
const ABSENT_AMOUNT = 0;
/** @hime5 cc-jev-pruner.hooks-output-classify.sole-count */
const SOLE_COUNT = 1;

/** @hime5 cc-jev-pruner.hooks-output-classify.output-category */
export type OutputCategory = "build" | "search" | "document" | "unknown";

export const exceedsOutputThreshold = (output: string, minTokens: number): boolean =>
  estimateTokens(output) > Math.max(MIN_OUTPUT_TOKENS, minTokens);

const isControl = (code: number): boolean =>
  code < TAB || (code > CARRIAGE_RETURN && code < SPACE) || code === DELETE;

export const looksBinary = (output: string): boolean => {
  if (Str.includes("\u0000")(output)) {
    return true;
  }
  const sample = Str.slice(START_OFFSET, BINARY_SAMPLE_CHARS)(output);
  const control = pipe(
    Arr.fromIterable(sample),
    Arr.filter((char) =>
      Str.codePointAt(START_OFFSET)(char).pipe(
        Option.getOrElse(() => ABSENT_AMOUNT),
        isControl,
      ),
    ),
  ).length;
  return control > Str.length(sample) * BINARY_CONTROL_RATIO;
};

const classifySimpleSegment = (only: readonly string[]): OutputCategory => {
  if (isSearchSegment(only)) {
    return "search";
  }
  if (isBuildSegment(only)) {
    return "build";
  }
  return "unknown";
};

export const classifyOutput = (command: string, output: string): OutputCategory => {
  if (looksStructured(command, output) || classifyInformation(output) === "reference") {
    return "document";
  }
  if (hasCompoundChar(command)) {
    return "unknown";
  }
  const segments = commandSegments(command);
  if (segments.length !== SOLE_COUNT) {
    return "unknown";
  }
  return classifySimpleSegment(segments[START_OFFSET] ?? []);
};
