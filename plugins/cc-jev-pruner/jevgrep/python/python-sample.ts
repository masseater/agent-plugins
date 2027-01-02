import { Array as Arr, Option, Order, pipe } from "effect";

import { foldLeft } from "#hooks/index.ts";
import { byteLength } from "#jevgrep/text.ts";

import type { Match } from "./python-matches.ts";
import { addInline, addLines, sourceOf } from "./python-preview.ts";
import type { Sampled, Source, PreviewStep } from "./python-preview.ts";

/** @hime5 cc-jev-pruner.jevgrep-python-sample.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 cc-jev-pruner.jevgrep-python-sample.smallest-count */
const SMALLEST_COUNT = 1;

/** @hime5 cc-jev-pruner.jevgrep-python-sample.final-offset */
const FINAL_OFFSET = 1;

/** @hime5 cc-jev-pruner.jevgrep-python-sample.unit-amount */
const UNIT_AMOUNT = 1;
/** @hime5 cc-jev-pruner.jevgrep-python-sample.start-offset */
const START_OFFSET = 0;

/** @hime5 cc-jev-pruner.jevgrep-python-sample.initial-count */
const INITIAL_COUNT = 0;
/** @hime5 cc-jev-pruner.jevgrep-python-sample.sample-share */
const SAMPLE_SHARE = 4;
/** @hime5 cc-jev-pruner.jevgrep-python-sample.split-share */
const SPLIT_SHARE = 3;
/** @hime5 cc-jev-pruner.jevgrep-python-sample.share */
const SHARE = 0.75;
/** @hime5 cc-jev-pruner.jevgrep-python-sample.header-cap */
const HEADER_CAP = 512;
/** @hime5 cc-jev-pruner.jevgrep-python-sample.window */
const WINDOW = 31;

/** @hime5 cc-jev-pruner.jevgrep-python-sample.python-preview */
export interface PythonPreview {
  readonly text: string;
  readonly previewBytes: number;
  readonly truncated: boolean;
}

/** @hime5 cc-jev-pruner.jevgrep-python-sample.task */
interface Task {
  readonly match: Match;
  readonly amount: number;
}

const sampledOf = (step: PreviewStep): Sampled => step.sampled;

const capped = (amount: number): number => Math.min(Math.floor(amount / SPLIT_SHARE), HEADER_CAP);

const contextStep = (source: Source, sampled: Sampled, task: Task): Sampled =>
  Option.match(task.match.context, {
    onNone: () => sampled,
    onSome: (context) =>
      sampledOf(
        addLines(source, sampled, {
          start: context.startLine,
          end: context.endLine,
          allowance: capped(task.amount),
          basis: "enclosing class context",
          fromEnd: false,
        }),
      ),
  });

const headerStep = (source: Source, sampled: Sampled, task: Task): Sampled => {
  const { match, amount: allowance } = task;
  const basis = "query-named declaration header";
  const header = sampledOf(
    addLines(source, sampled, {
      start: match.start,
      end: match.headerEnd,
      allowance,
      basis,
      fromEnd: false,
    }),
  );
  if (match.headerColumnEnd === START_OFFSET) {
    return header;
  }
  return sampledOf(
    addInline(source, header, {
      line: match.headerLine,
      startColumn: START_OFFSET,
      endColumn: match.headerColumnEnd,
      allowance,
      basis,
    }),
  );
};

const bodyStep = (source: Source, sampled: Sampled, task: Task): Sampled => {
  const { match, amount: remaining } = task;
  if (match.bodyColumn === START_OFFSET) {
    return sampledOf(
      addLines(source, sampled, {
        start: match.bodyStart,
        end: match.end,
        allowance: remaining,
        basis: "query-named implementation",
        fromEnd: false,
      }),
    );
  }
  const line = Option.getOrElse(Arr.get(source.lines, match.bodyStart - ADJACENT_OFFSET), () => "");
  const inline = sampledOf(
    addInline(source, sampled, {
      line: match.bodyStart,
      startColumn: match.bodyColumn,
      endColumn: line.length,
      allowance: remaining,
      basis: "query-named implementation",
    }),
  );
  return sampledOf(
    addLines(source, inline, {
      start: match.bodyStart + ADJACENT_OFFSET,
      end: match.end,
      allowance: remaining - (inline.used - sampled.used),
      basis: "query-named implementation continuation",
      fromEnd: false,
    }),
  );
};

const matchStep =
  (source: Source, perMatch: number) =>
  (sampled: Sampled, match: Match): Sampled => {
    const context = contextStep(source, sampled, { match, amount: perMatch });
    const contextCost = context.used - sampled.used;
    const header = headerStep(source, context, { match, amount: capped(perMatch - contextCost) });
    const remaining = perMatch - contextCost - (header.used - context.used);
    return bodyStep(source, header, { match, amount: remaining });
  };

const distributed = (source: Source, sampled: Sampled): Sampled => {
  const count = source.lines.length;
  const positions = pipe(
    [
      Math.floor(count / SPLIT_SHARE) + ADJACENT_OFFSET,
      Math.floor((count + count) / SPLIT_SHARE) + ADJACENT_OFFSET,
      Math.max(SMALLEST_COUNT, count - WINDOW),
    ],
    Arr.dedupe,
    Arr.sortWith((position) => position, Order.Number),
  );
  const starts = pipe(
    positions,
    Arr.map((start, index) => ({ start, index })),
  );
  return foldLeft(starts, sampled, (state, { start, index }) =>
    sampledOf(
      addLines(source, state, {
        start,
        end: Math.min(start + WINDOW, count),
        allowance: Math.floor((source.budget - state.used) / (positions.length - index)),
        basis: "distributed context",
        fromEnd: index === positions.length - FINAL_OFFSET,
      }),
    ),
  );
};

export const pythonPreview = (
  text: string,
  budget: number,
  matches: readonly Match[],
): PythonPreview => {
  const sourceBytes = byteLength(text);
  if (sourceBytes <= budget) {
    return { text, previewBytes: sourceBytes, truncated: false };
  }
  const source = sourceOf(text, budget);
  const empty: Sampled = { used: INITIAL_COUNT, parts: [], seen: new Set() };
  const opening = sampledOf(
    addLines(source, empty, {
      start: UNIT_AMOUNT,
      end: source.lines.length,
      allowance: Math.floor(budget / SAMPLE_SHARE),
      basis: "opening context",
      fromEnd: false,
    }),
  );
  const perMatch = Math.max(
    UNIT_AMOUNT,
    Math.floor(
      Math.floor((budget - opening.used) * SHARE) / Math.max(SMALLEST_COUNT, matches.length),
    ),
  );
  const final = distributed(source, foldLeft(matches, opening, matchStep(source, perMatch)));
  return { text: Arr.join(final.parts, ""), previewBytes: final.used, truncated: true };
};
