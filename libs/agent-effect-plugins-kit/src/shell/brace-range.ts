import { Array as Arr, Number as Num, Option, String as Str, pipe } from "effect";

/** @hime5 agent-effect-plugins-kit.shell.brace-range.numbers */
const NUMBERS = /^(?<first>-?\d+)\.\.(?<last>-?\d+)(?:\.\.(?<step>-?\d+))?$/u;

/** @hime5 agent-effect-plugins-kit.shell.brace-range.letters */
const LETTERS = /^(?<first>[a-z])\.\.(?<last>[a-z])(?:\.\.(?<step>-?\d+))?$/iu;

/** @hime5 agent-effect-plugins-kit.shell.brace-range.padded */
const PADDED = /^-?0\d/u;

/** @hime5 agent-effect-plugins-kit.shell.brace-range.smallest-step */
const SMALLEST_STEP = 1;

/** @hime5 agent-effect-plugins-kit.shell.brace-range.start-offset */
const START_OFFSET = 0;

/** @hime5 agent-effect-plugins-kit.shell.brace-range.empty-size */
const EMPTY_SIZE = 0;

/** @hime5 agent-effect-plugins-kit.shell.brace-range.absent-amount */
const ABSENT_AMOUNT = 0;

/** @hime5 agent-effect-plugins-kit.shell.brace-range.ends */
type Ends = Readonly<{ first: string; last: string; step: number }>;

const endsIn =
  (pattern: RegExp) =>
  (text: string): Option.Option<Ends> =>
    pipe(
      Option.fromNullishOr(pattern.exec(text)),
      Option.flatMap(({ groups }) => Option.fromNullishOr(groups)),
      Option.map(({ first = "", last = "", step = "" }) => ({
        first,
        last,
        step: Math.max(Math.abs(Number(step)), SMALLEST_STEP),
      })),
    );

const between = (
  { first, last, step }: Readonly<Record<"first" | "last" | "step", number>>,
  most: number,
): Option.Option<readonly number[]> => {
  const steps = Math.floor(Math.abs(last - first) / step);
  if (!Num.isLessThan(most)(steps)) {
    return Option.none();
  }
  const direction = Math.sign(last - first) * step;
  return Option.some(
    pipe(
      Arr.range(START_OFFSET, steps),
      Arr.map((at) => first + at * direction),
    ),
  );
};

const padded =
  (width: number) =>
  (value: number): string => {
    const digits = String(Math.abs(value));
    if (value < EMPTY_SIZE) {
      return `-${Str.padStart(width - SMALLEST_STEP, "0")(digits)}`;
    }
    return Str.padStart(width, "0")(digits);
  };

const widthOf = ({ first, last }: Ends): number => {
  if (PADDED.test(first) || PADDED.test(last)) {
    return Math.max(first.length, last.length);
  }
  return ABSENT_AMOUNT;
};

const numbersOf = (text: string, most: number): Option.Option<readonly string[]> =>
  pipe(
    endsIn(NUMBERS)(text),
    Option.flatMap((ends) => {
      const shown = padded(widthOf(ends));
      return pipe(
        between({ first: Number(ends.first), last: Number(ends.last), step: ends.step }, most),
        Option.map(Arr.map(shown)),
      );
    }),
  );

const codeOf = (letter: string): number =>
  pipe(
    Str.codePointAt(START_OFFSET)(letter),
    Option.getOrElse(() => ABSENT_AMOUNT),
  );

const lettersOf = (text: string, most: number): Option.Option<readonly string[]> =>
  pipe(
    endsIn(LETTERS)(text),
    Option.flatMap(({ first, last, step }) =>
      between({ first: codeOf(first), last: codeOf(last), step }, most),
    ),
    Option.map(Arr.map((code) => String.fromCodePoint(code))),
  );

export const rangeOf = (text: string, most: number): Option.Option<readonly string[]> =>
  pipe(
    numbersOf(text, most),
    Option.orElse(() => lettersOf(text, most)),
  );
