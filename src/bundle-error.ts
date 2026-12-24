import { stripVTControlCharacters } from "node:util";

import { Array as Arr, Option, Predicate, String as Str, pipe } from "effect";

/** @hime5 agent-plugins.bundle-error.shown-errors */
const SHOWN_ERRORS = 3;
/** @hime5 agent-plugins.bundle-error.header */
const HEADER = "Build failed";
/** @hime5 agent-plugins.bundle-error.no-detail */
const NO_DETAIL = "Run the bundle to see the error.";
/** @hime5 agent-plugins.bundle-error.open-bracket */
const OPEN_BRACKET = "[";
/** @hime5 agent-plugins.bundle-error.close-bracket */
const CLOSE_BRACKET = "]";

const isCodeChar = (char: string): boolean => (char >= "A" && char <= "Z") || char === "_";

const isErrorLine = (line: string): boolean =>
  pipe(
    Str.indexOf(OPEN_BRACKET)(line),
    Option.map((start) => Str.slice(start + OPEN_BRACKET.length)(line)),
    Option.flatMap((rest) =>
      pipe(
        Str.indexOf(CLOSE_BRACKET)(rest),
        Option.map((end) => Str.takeLeft(end)(rest)),
      ),
    ),
    Option.exists(
      (code) => Str.isNonEmpty(code) && pipe(Str.split(code, ""), Arr.every(isCodeChar)),
    ),
  );

const linesOf = (error: unknown): readonly string[] =>
  pipe(
    Option.liftPredicate(error, Predicate.isError),
    Option.map(({ message }) => message),
    Option.getOrElse(() => String(error)),
    stripVTControlCharacters,
    Str.split("\n"),
    Arr.map(Str.trim),
    Arr.filter(Str.isNonEmpty),
  );

/** @internal */
export const bundleErrorDetail = (error: unknown): string => {
  const lines = linesOf(error);
  return pipe(
    lines,
    Arr.filter(isErrorLine),
    Arr.take(SHOWN_ERRORS),
    Arr.match({
      onEmpty: () =>
        pipe(
          lines,
          Arr.findFirst((line) => !Str.startsWith(HEADER)(line)),
          Option.getOrElse(() => NO_DETAIL),
        ),
      onNonEmpty: Arr.join(" "),
    }),
  );
};
