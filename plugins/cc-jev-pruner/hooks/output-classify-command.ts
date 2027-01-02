import {
  COMPOUND_CHARS,
  DIRECT_BUILD_PROGRAMS,
  DOCUMENT_PROGRAMS,
  JS_BUILD_SCRIPTS,
  JS_DIRECT_SUBCOMMANDS,
  JS_RUNNERS,
  NATIVE_BUILD_SUBCOMMANDS,
  PIPED_DOCUMENT_PROGRAMS,
  SEARCH_PROGRAMS,
  SEPARATORS,
} from "./output-classify-tables.js";
import { baseName } from "./vendor/_r_masseater/quinvaro.js";
import { Array as Arr, Option, Predicate, String as Str, pipe } from "./vendor/effect.js";
import { parse } from "./vendor/shell-quote.js";

/** @hime5 cc-jev-pruner.hooks-output-classify-command.start-offset */
const START_OFFSET = 0;
/** @hime5 cc-jev-pruner.hooks-output-classify-command.number-base */
const NUMBER_BASE = 1;

/** @hime5 cc-jev-pruner.hooks-output-classify-command.successor-index */
const SUCCESSOR_INDEX = 1;

/** @hime5 cc-jev-pruner.hooks-output-classify-command.sole-count */
const SOLE_COUNT = 1;

/** @hime5 cc-jev-pruner.hooks-output-classify-command.segment-fold */
interface SegmentFold {
  readonly segments: readonly (readonly string[])[];
  readonly current: readonly string[];
}

export const isIdentStart = (ch: string): boolean =>
  (ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z") || ch === "_";

export const isIdentChar = (ch: string): boolean => isIdentStart(ch) || (ch >= "0" && ch <= "9");

const isAssignmentWord = (word: string): boolean =>
  pipe(
    Str.indexOf("=")(word),
    Option.filter((eq) => eq > START_OFFSET),
    Option.map((eq) => Str.slice(START_OFFSET, eq)(word)),
    Option.exists((name) =>
      pipe(
        Arr.fromIterable(name),
        Arr.matchLeft({
          onEmpty: () => false,
          onNonEmpty: (head, tail) =>
            isIdentStart(head) &&
            pipe(
              tail,
              Arr.every((ch) => isIdentChar(ch)),
            ),
        }),
      ),
    ),
  );

export const hasCompoundChar = (command: string): boolean =>
  pipe(
    Arr.fromIterable(command),
    Arr.some((char) => COMPOUND_CHARS.has(char)),
  );

const isSeparatorEntry = (entry: ReturnType<typeof parse>[number]): boolean =>
  !Predicate.isString(entry) && "op" in entry && SEPARATORS.has(entry.op);

const stepSegment = (fold: SegmentFold, entry: ReturnType<typeof parse>[number]): SegmentFold => {
  if (Predicate.isString(entry)) {
    return { segments: fold.segments, current: Arr.append(fold.current, entry) };
  }
  if (isSeparatorEntry(entry) && Arr.isReadonlyArrayNonEmpty(fold.current)) {
    return { segments: Arr.append(fold.segments, fold.current), current: [] };
  }
  return fold;
};

export const commandSegments = (command: string): readonly (readonly string[])[] => {
  const entries = parse(command, (key) => `$${key}`);
  const initial: SegmentFold = { segments: [], current: [] };
  const done = Arr.reduce(entries, initial, stepSegment);
  if (Arr.isReadonlyArrayNonEmpty(done.current)) {
    return Arr.append(done.segments, done.current);
  }
  return done.segments;
};

const programAndArgs = (
  words: readonly string[],
): Option.Option<{ readonly program: string; readonly args: readonly string[] }> =>
  pipe(
    Arr.findFirstIndex(words, (word) => !isAssignmentWord(word)),
    Option.map((index) => ({
      program: baseName(words.at(index) ?? ""),
      args: Arr.drop(words, index + NUMBER_BASE),
    })),
  );

const matchesDocumentProgram = (program: string, allowDiff: boolean): boolean => {
  if (allowDiff) {
    return DOCUMENT_PROGRAMS.has(program);
  }
  return PIPED_DOCUMENT_PROGRAMS.has(program);
};

const isDocumentSegment = (words: readonly string[], allowDiff: boolean): boolean =>
  Option.exists(programAndArgs(words), ({ program, args }) => {
    if (matchesDocumentProgram(program, allowDiff)) {
      return true;
    }
    if (program === "git") {
      return Option.exists(Arr.head(args), (sub) => sub === "diff" || sub === "show");
    }
    return false;
  });

export const isSearchSegment = (words: readonly string[]): boolean =>
  Option.exists(programAndArgs(words), ({ program, args }) => {
    if (SEARCH_PROGRAMS.has(program)) {
      return true;
    }
    return program === "git" && Option.contains(Arr.head(args), "grep");
  });

const isJsBuildScript = (name: string): boolean => {
  const head = pipe(
    Str.split(":")(name),
    Arr.head,
    Option.getOrElse(() => name),
  );
  return JS_BUILD_SCRIPTS.has(head);
};

const isJsBuildArgs = (args: readonly string[]): boolean => {
  const first = args[START_OFFSET] ?? "";
  if (JS_DIRECT_SUBCOMMANDS.has(first)) {
    return true;
  }
  if (first === "run") {
    return isJsBuildScript(args.at(SUCCESSOR_INDEX) ?? "");
  }
  return isJsBuildScript(first);
};

export const isBuildSegment = (words: readonly string[]): boolean =>
  Option.exists(programAndArgs(words), ({ program, args }) => {
    if (DIRECT_BUILD_PROGRAMS.has(program)) {
      return true;
    }
    if (JS_RUNNERS.has(program)) {
      return isJsBuildArgs(args);
    }
    if (program === "cargo" || program === "go") {
      return Option.exists(Arr.head(args), (sub) => NATIVE_BUILD_SUBCOMMANDS.has(sub));
    }
    return program === "cmake" && Option.contains(Arr.head(args), "--build");
  });

export const hasDocumentCommand = (command: string): boolean => {
  const segments = commandSegments(command);
  const isSimple = !hasCompoundChar(command) && segments.length === SOLE_COUNT;
  if (isSimple && isDocumentSegment(segments[START_OFFSET] ?? [], true)) {
    return true;
  }
  return pipe(
    segments,
    Arr.some((segment) => isDocumentSegment(segment, false)),
  );
};
