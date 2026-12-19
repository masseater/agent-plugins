import { baseName } from "@r_masseater/quinvaro";
import { Array as Arr, Option, Predicate, String as Str, pipe } from "effect";
import { parse } from "shell-quote";
import type { ParseEntry } from "shell-quote";

/** @hime5 mstyle.hooks.lib.shell-commands.redirects */
const REDIRECTS: ReadonlySet<string> = new Set([">", ">>", ">|", "&>", "&>>"]);
/** @hime5 mstyle.hooks.lib.shell-commands.separators */
const SEPARATORS: ReadonlySet<string> = new Set([";", "&&", "||", "|", "&", "|&", "(", ")", ";;"]);
/** @hime5 mstyle.hooks.lib.shell-commands.pipes */
const PIPES: ReadonlySet<string> = new Set(["|", "|&"]);
/** @hime5 mstyle.hooks.lib.shell-commands.glob */
const GLOB = "glob";
/** @hime5 mstyle.hooks.lib.shell-commands.shells */
const SHELLS: ReadonlySet<string> = new Set(["sh", "bash", "zsh", "dash"]);
/** @hime5 mstyle.hooks.lib.shell-commands.script-flag */
const SCRIPT_FLAG = "-c";
/** @hime5 mstyle.hooks.lib.shell-commands.end-of-options */
const END_OF_OPTIONS = "--";
/** @hime5 mstyle.hooks.lib.shell-commands.max-nesting */
const MAX_NESTING = 4;
/** @hime5 mstyle.hooks.lib.shell-commands.next */
const NEXT = 1;
/** @hime5 mstyle.hooks.lib.shell-commands.top-level */
const TOP_LEVEL = 0;

/** @hime5 mstyle.hooks.lib.shell-commands.wrapper */
interface Wrapper {
  readonly valued: ReadonlySet<string>;
  readonly operands: number;
}

const wrapper = (valued: readonly string[], operands = TOP_LEVEL): Wrapper => ({
  valued: new Set(valued),
  operands,
});

/** @hime5 mstyle.hooks.lib.shell-commands.wrappers */
const WRAPPERS: ReadonlyMap<string, Wrapper> = new Map([
  ["env", wrapper(["-u", "--unset", "-C", "--chdir", "-S", "--split-string"])],
  ["command", wrapper([])],
  ["builtin", wrapper([])],
  ["exec", wrapper(["-a"])],
  ["nohup", wrapper([])],
  ["time", wrapper(["-f", "--format", "-o", "--output"])],
  ["nice", wrapper(["-n", "--adjustment"])],
  ["timeout", wrapper(["-s", "--signal", "-k", "--kill-after"], NEXT)],
  ["stdbuf", wrapper(["-i", "-o", "-e"])],
  ["sudo", wrapper(["-u", "-g", "-C", "-D", "-h", "-p", "-r", "-t", "-U", "-T"])],
  ["doas", wrapper(["-u", "-C"])],
  [
    "xargs",
    wrapper([
      "-a",
      "-d",
      "-E",
      "-I",
      "-L",
      "-n",
      "-P",
      "-s",
      "--arg-file",
      "--delimiter",
      "--max-args",
      "--max-procs",
      "--max-chars",
    ]),
  ],
]);
/** @hime5 mstyle.hooks.lib.shell-commands.argument-feeder */
const ARGUMENT_FEEDER = "xargs";
/** @hime5 mstyle.hooks.lib.shell-commands.finder */
const FINDER = "find";
/** @hime5 mstyle.hooks.lib.shell-commands.find-delete */
const FIND_DELETE = "-delete";
/** @hime5 mstyle.hooks.lib.shell-commands.find-runners */
const FIND_RUNNERS: ReadonlySet<string> = new Set(["-exec", "-execdir", "-ok", "-okdir"]);
/** @hime5 mstyle.hooks.lib.shell-commands.find-path-tests */
const FIND_PATH_TESTS: ReadonlySet<string> = new Set(["-path", "-wholename", "-ipath"]);
/** @hime5 mstyle.hooks.lib.shell-commands.find-ends */
const FIND_ENDS: ReadonlySet<string> = new Set([";", "+"]);
/** @hime5 mstyle.hooks.lib.shell-commands.found */
const FOUND = "{}";
/** @hime5 mstyle.hooks.lib.shell-commands.remover */
const REMOVER = "rm";
/** @hime5 mstyle.hooks.lib.shell-commands.current-directory */
const CURRENT_DIRECTORY = ".";

/** @hime5 mstyle.hooks.lib.shell-commands.simple */
export interface Simple {
  readonly words: readonly string[];
  readonly redirectTargets: readonly string[];
}

/** @hime5 mstyle.hooks.lib.shell-commands.program */
export interface Program {
  readonly name: string;
  readonly args: readonly string[];
}

/** @hime5 mstyle.hooks.lib.shell-commands.piped-simple */
interface PipedSimple extends Simple {
  readonly input: readonly string[];
}

/** @hime5 mstyle.hooks.lib.shell-commands.building */
interface Building {
  readonly done: readonly PipedSimple[];
  readonly current: PipedSimple;
  readonly redirecting: boolean;
}

/** @hime5 mstyle.hooks.lib.shell-commands.launch */
interface Launch {
  readonly at: number;
  readonly fed: boolean;
}

const EMPTY: PipedSimple = { words: [], redirectTargets: [], input: [] };

const isAsciiLetter = (char: string): boolean =>
  (char >= "A" && char <= "Z") || (char >= "a" && char <= "z");

const isAsciiDigit = (char: string): boolean => char >= "0" && char <= "9";

const assignedName = (word: string): Option.Option<string> =>
  pipe(
    Str.indexOf("=")(word),
    Option.filter((equals) => equals > TOP_LEVEL),
    Option.map((equals) => Str.slice(TOP_LEVEL, equals)(word)),
    Option.filter((name) => {
      const chars = Arr.fromIterable(name);
      return (
        Arr.head(chars).pipe(Option.exists((first) => isAsciiLetter(first) || first === "_")) &&
        pipe(
          chars,
          Arr.every((char) => isAsciiLetter(char) || isAsciiDigit(char) || char === "_"),
        )
      );
    }),
  );

const isShellAssignment = (word: string): boolean => Option.isSome(assignedName(word));

const opOf = (entry: ParseEntry): Option.Option<string> => {
  if (!Predicate.isString(entry) && "op" in entry && entry.op !== GLOB) {
    return Option.some(entry.op);
  }
  return Option.none();
};

const wordOf = (entry: ParseEntry): Option.Option<string> => {
  if (Predicate.isString(entry)) {
    return Option.some(entry);
  }
  if ("pattern" in entry) {
    return Option.some(entry.pattern);
  }
  return Option.none();
};

const isBlank = (simple: Simple): boolean =>
  Arr.isReadonlyArrayEmpty(simple.words) && Arr.isReadonlyArrayEmpty(simple.redirectTargets);

const flushed = (state: Building, input: readonly string[]): Building => {
  if (isBlank(state.current)) {
    return { ...state, current: { ...EMPTY, input } };
  }
  return { ...state, done: [...state.done, state.current], current: { ...EMPTY, input } };
};

const pipedInput = (simple: PipedSimple): readonly string[] => [
  ...simple.input,
  ...simple.words,
  ...simple.redirectTargets,
];

const separatedBy = (state: Building, op: string): Building => {
  if (PIPES.has(op)) {
    return flushed(state, pipedInput(state.current));
  }
  if (SEPARATORS.has(op)) {
    return flushed(state, []);
  }
  return state;
};

const withOp = (state: Building, op: string): Building => ({
  ...separatedBy(state, op),
  redirecting: REDIRECTS.has(op),
});

const withWord = (state: Building, word: string): Building => {
  const { current } = state;
  if (state.redirecting) {
    const redirectTargets = [...current.redirectTargets, word];
    return { ...state, current: { ...current, redirectTargets }, redirecting: false };
  }
  return { ...state, current: { ...current, words: [...current.words, word] }, redirecting: false };
};

const stepped = (state: Building, entry: ParseEntry): Building => {
  const op = opOf(entry);
  if (Option.isSome(op)) {
    return withOp(state, op.value);
  }
  return Option.match(wordOf(entry), {
    onNone: () => state,
    onSome: (word) => withWord(state, word),
  });
};

const simpleCommands = (entries: readonly ParseEntry[]): readonly PipedSimple[] => {
  const start: Building = { done: [], current: EMPTY, redirecting: false };
  const [end] = pipe(
    entries,
    Arr.mapAccum(start, (state, entry) => [stepped(state, entry), entry]),
  );
  return flushed(end, []).done;
};

const isOption = (word: string): boolean => Str.startsWith("-")(word) && word.length > NEXT;

const afterOptions = (words: readonly string[], at: number, valued: ReadonlySet<string>): number =>
  pipe(
    Arr.get(words, at),
    Option.match({
      onNone: () => at,
      onSome: (word) => {
        if (word === END_OF_OPTIONS) {
          return at + NEXT;
        }
        if (!isOption(word)) {
          return at;
        }
        if (valued.has(word)) {
          return afterOptions(words, at + NEXT + NEXT, valued);
        }
        return afterOptions(words, at + NEXT, valued);
      },
    }),
  );

const launchFrom = (words: readonly string[], from: number, fed: boolean): Option.Option<Launch> =>
  pipe(
    Arr.findFirstIndex(Arr.drop(words, from), (word) => !isShellAssignment(word)),
    Option.map((offset) => from + offset),
    Option.flatMap((at) => {
      const name = baseName(words.at(at) ?? "");
      return Option.match(Option.fromNullishOr(WRAPPERS.get(name)), {
        onNone: () => Option.some({ at, fed }),
        onSome: (wrapping) =>
          launchFrom(
            words,
            afterOptions(words, at + NEXT, wrapping.valued) + wrapping.operands,
            fed || name === ARGUMENT_FEEDER,
          ),
      });
    }),
  );

const programAt = (words: readonly string[], index: number): Option.Option<Program> =>
  pipe(
    Arr.get(words, index),
    Option.map((first) => ({
      name: baseName(first),
      args: Arr.drop(words, index + NEXT),
    })),
  );

export const programOf = (words: readonly string[]): Option.Option<Program> =>
  pipe(
    launchFrom(words, TOP_LEVEL, false),
    Option.flatMap(({ at }) => programAt(words, at)),
  );

const scriptOf = (program: Program): Option.Option<string> =>
  pipe(
    Arr.findFirstIndex(program.args, (arg) => arg === SCRIPT_FLAG),
    Option.flatMap((at) => Arr.get(program.args, at + NEXT)),
  );

const nestedScripts = (simple: Simple): readonly string[] =>
  pipe(
    programOf(simple.words),
    Option.filter((program) => SHELLS.has(program.name)),
    Option.flatMap(scriptOf),
    Option.toArray,
  );

const fedWords = ({ words, redirectTargets, input }: PipedSimple): Simple => {
  if (Option.exists(launchFrom(words, TOP_LEVEL, false), ({ fed }) => fed)) {
    return { words: [...words, ...input], redirectTargets };
  }
  return { words, redirectTargets };
};

const isFindExpression = (arg: string): boolean =>
  Str.startsWith("-")(arg) || arg === "(" || arg === "!";

const testedPaths = (args: readonly string[]): readonly string[] =>
  pipe(
    args,
    Arr.flatMap((arg, at) => {
      if (FIND_PATH_TESTS.has(arg)) {
        return Option.toArray(Arr.get(args, at + NEXT));
      }
      return [];
    }),
  );

const replacedFound =
  (starts: readonly string[]) =>
  (word: string): readonly string[] => {
    if (word === FOUND) {
      return starts;
    }
    return [word];
  };

const deletedBy = (args: readonly string[], starts: readonly string[]): readonly Simple[] => {
  if (Arr.contains(args, FIND_DELETE)) {
    return [{ words: [REMOVER, ...starts], redirectTargets: [] }];
  }
  return [];
};

const startsOf = (args: readonly string[]): readonly string[] => {
  const starts = Arr.takeWhile(args, (arg) => !isFindExpression(arg));
  if (Arr.isReadonlyArrayNonEmpty(starts)) {
    return [...starts, ...testedPaths(args)];
  }
  return [CURRENT_DIRECTORY, ...testedPaths(args)];
};

const runnersOf = (args: readonly string[], starts: readonly string[]): readonly Simple[] =>
  pipe(
    Arr.findFirstIndex(args, (arg) => FIND_RUNNERS.has(arg)),
    Option.match({
      onNone: (): readonly Simple[] => [],
      onSome: (at) => {
        const rest = Arr.drop(args, at + NEXT);
        const run = Arr.takeWhile(rest, (arg) => !FIND_ENDS.has(arg));
        const words = pipe(run, Arr.flatMap(replacedFound(starts)));
        return [
          { words, redirectTargets: [] },
          ...runnersOf(Arr.drop(rest, run.length + NEXT), starts),
        ];
      },
    }),
  );

const foundCommands = (simple: Simple): readonly Simple[] =>
  pipe(
    programOf(simple.words),
    Option.filter((program) => program.name === FINDER),
    Option.match({
      onNone: (): readonly Simple[] => [],
      onSome: ({ args }) => {
        const starts = startsOf(args);
        return [...deletedBy(args, starts), ...runnersOf(args, starts)];
      },
    }),
  );

const keepVariable = (key: string): string => `$${key}`;

const assignments = (entries: readonly ParseEntry[]): ReadonlyMap<string, string> =>
  new Map(
    pipe(
      entries,
      Arr.flatMap((entry) => Option.toArray(wordOf(entry))),
      Arr.flatMap((word) =>
        pipe(
          assignedName(word),
          Option.map((name): readonly [string, string] => [
            name,
            Str.slice(name.length + NEXT)(word),
          ]),
          Option.toArray,
        ),
      ),
    ),
  );

const parsed = (command: string): readonly ParseEntry[] => {
  const assigned = assignments(parse(command, keepVariable));
  return parse(command, (key) => assigned.get(key) ?? keepVariable(key), { splitUnquoted: true });
};

const commandsAt = (command: string, depth: number): readonly Simple[] => {
  const own = pipe(simpleCommands(parsed(command)), Arr.map(fedWords));
  const found = pipe(own, Arr.flatMap(foundCommands));
  const direct = [...own, ...found];
  if (depth >= MAX_NESTING) {
    return direct;
  }
  const nested = pipe(
    direct,
    Arr.flatMap(nestedScripts),
    Arr.flatMap((script) => commandsAt(script, depth + NEXT)),
  );
  return [...direct, ...nested];
};

export const allSimpleCommands = (command: string): readonly Simple[] =>
  commandsAt(command, TOP_LEVEL);
