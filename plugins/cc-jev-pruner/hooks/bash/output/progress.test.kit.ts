import type { Ask } from "../../jev.js";
import {
  ONE_STEP,
  answersFor,
  chunkTextsOf,
  contains,
  lineAt,
  linesOf,
  repeated,
} from "../../jev.test.kit.js";
import { choose } from "../../request.js";
import { Array as Arr, Effect, Record as Rec, pipe } from "../../vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-progress-test-kit.lines */
export const LINES = 1800;
/** @hime5 cc-jev-pruner.hooks-progress-test-kit.closing-line */
export const CLOSING_LINE = 1799;
/** @hime5 cc-jev-pruner.hooks-progress-test-kit.words */
const WORDS = 5;
/** @hime5 cc-jev-pruner.hooks-progress-test-kit.sure-keep */
export const SURE_KEEP = 0.99;
/** @hime5 cc-jev-pruner.hooks-progress-test-kit.sure-drop */
export const SURE_DROP = 0.01;
/** @hime5 cc-jev-pruner.hooks-progress-test-kit.near */
const NEAR = 0.12;
/** @hime5 cc-jev-pruner.hooks-progress-test-kit.important */
export const IMPORTANT = /ERROR|Exit status/u;

export const progressWith = (replacements: ReadonlyMap<number, string>): readonly string[] =>
  linesOf(
    LINES,
    (index) =>
      replacements.get(index) ??
      `progress: cache entry ${String(index)} already current; ${repeated("unchanged ", WORDS)}`,
  );

export const around = (index: number): readonly number[] => [
  index - ONE_STEP,
  index,
  index + ONE_STEP,
];

export const allKept = (
  output: string,
  lines: readonly string[],
  indexes: readonly number[],
): boolean =>
  pipe(
    indexes,
    Arr.every((index) => contains(output, lineAt(lines, index))),
  );

export const importantAsk =
  (near: readonly string[]): Ask =>
  (state, questions) => {
    const texts = chunkTextsOf(state);
    const score = (id: string): number =>
      choose(
        IMPORTANT.test(texts.get(id) ?? ""),
        SURE_KEEP,
        choose(Arr.contains(near, id), NEAR, SURE_DROP),
      );
    return Effect.succeed(
      pipe(
        answersFor(questions, score),
        Rec.filter((_answer, id) => texts.has(id)),
      ),
    );
  };
