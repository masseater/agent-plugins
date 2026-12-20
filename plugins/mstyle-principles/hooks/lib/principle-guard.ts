import { allSimpleCommands, programOf } from "@r_masseater/node-repo/shell-commands";
import type { Simple } from "@r_masseater/node-repo/shell-commands";
import { Array as Arr, Option, Schema, String as Str, pipe } from "effect";

/** @hime5 mstyle-principles.hooks.lib.principle-guard.entry-commands */
export const ENTRY_COMMANDS: readonly string[] = [
  "/do-principle",
  "/mstyle-principles:do-principle",
];

/** @hime5 mstyle-principles.hooks.lib.principle-guard.principle-file */
const PRINCIPLE_FILE = "PRINCIPLE.md";

/** @hime5 mstyle-principles.hooks.lib.principle-guard.reason */
export const REASON = `原則（\`principle-\` で始まるスキルと各ディレクトリの ${PRINCIPLE_FILE}）を変更できるのは、持ち主が \`/do-principle enable\` を実行したセッションに限られる。原則と食い違う事実に気づいたときは原則を書き換えず、lessons プラグインの \`lessons-\` で始まるスキルに記録する。原則プラグインのコードや README、mstyle の usecases と references はそのまま編集してよい。`;

/** @hime5 mstyle-principles.hooks.lib.principle-guard.tool-call */
export interface ToolCall {
  readonly toolName: string;
  readonly toolInput: Readonly<Record<string, unknown>>;
}

/** @hime5 mstyle-principles.hooks.lib.principle-guard.file-tools */
const FILE_TOOLS: ReadonlySet<string> = new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]);

/** @hime5 mstyle-principles.hooks.lib.principle-guard.github-write-suffixes */
const GITHUB_WRITE_SUFFIXES: readonly string[] = [
  "__create_or_update_file",
  "__delete_file",
  "__push_files",
];

/** @hime5 mstyle-principles.hooks.lib.principle-guard.shell-mutators */
const SHELL_MUTATORS: ReadonlySet<string> = new Set([
  "rm",
  "mv",
  "cp",
  "tee",
  "ln",
  "truncate",
  "dd",
  "install",
  "unlink",
  "python",
  "python3",
  "node",
  "perl",
  "ruby",
  "bun",
  "deno",
]);

/** @hime5 mstyle-principles.hooks.lib.principle-guard.git-mutators */
const GIT_MUTATORS: ReadonlySet<string> = new Set([
  "mv",
  "rm",
  "checkout",
  "restore",
  "apply",
  "am",
  "cherry-pick",
  "revert",
  "reset",
  "stash",
]);

const isString = Schema.is(Schema.String);

/** @hime5 mstyle-principles.hooks.lib.principle-guard.pushed-file */
const PushedFile = Schema.Struct({ path: Schema.String });

const decodePushedFiles = Schema.decodeUnknownOption(Schema.Array(PushedFile));

const stringIn =
  (toolInput: ToolCall["toolInput"]) =>
  (key: string): Option.Option<string> =>
    Option.liftPredicate(toolInput[key], isString);

const stringField =
  (keys: readonly string[]) =>
  ({ toolInput }: ToolCall): string =>
    pipe(
      Arr.findFirst(keys, stringIn(toolInput)),
      Option.getOrElse(() => ""),
    );

const pathOf = stringField(["file_path", "notebook_path"]);

const commandOf = stringField(["command"]);

const pushedPathsOf = ({ toolInput }: ToolCall): readonly string[] => [
  ...Option.toArray(stringIn(toolInput)("path")),
  ...pipe(
    decodePushedFiles(toolInput["files"]),
    Option.map(Arr.map((file) => file.path)),
    Option.getOrElse((): readonly string[] => []),
  ),
];

/** @hime5 mstyle-principles.hooks.lib.principle-guard.one */
const ONE = 1;
/** @hime5 mstyle-principles.hooks.lib.principle-guard.two */
const TWO = 2;

const isGithubWrite = (toolName: string): boolean =>
  Str.startsWith("mcp__")(toolName) &&
  Str.includes("github")(toolName) &&
  pipe(
    GITHUB_WRITE_SUFFIXES,
    Arr.some((suffix) => Str.endsWith(suffix)(toolName)),
  );

const hasPrincipleSkillSegment = (segments: readonly string[]): boolean =>
  pipe(
    segments,
    Arr.some((segment, index) => {
      const next = segments.at(index + ONE) ?? "";
      return segment === "skills" && Str.startsWith("principle-")(next);
    }),
  );

/** @hime5 mstyle-principles.hooks.lib.principle-guard.current-segment */
const CURRENT_SEGMENT = ".";
/** @hime5 mstyle-principles.hooks.lib.principle-guard.parent-segment */
const PARENT_SEGMENT = "..";

const settledSegments = (segments: readonly string[]): readonly string[] =>
  Arr.reduce(segments, Arr.empty<string>(), (kept, segment) => {
    if (segment === CURRENT_SEGMENT) {
      return kept;
    }
    if (segment === PARENT_SEGMENT) {
      return Arr.dropRight(kept, ONE);
    }
    return Arr.append(kept, segment);
  });

const isPrinciplePath = (path: string): boolean => {
  if (Str.isEmpty(path)) {
    return false;
  }
  const normalized = Str.replaceAll("\\", "/")(path);
  const segments = pipe(normalized, Str.split("/"), Arr.filter(Str.isNonEmpty), settledSegments);
  const last = segments.at(-ONE);
  if (last === PRINCIPLE_FILE || last === "mstyle-principles") {
    return true;
  }
  if (segments.length >= TWO && segments.at(-TWO) === "mstyle-principles" && last === "skills") {
    return true;
  }
  return hasPrincipleSkillSegment(segments);
};

const isSedInPlace = (args: readonly string[]): boolean =>
  pipe(
    args,
    Arr.some(
      (arg) => Str.startsWith("-")(arg) && !Str.startsWith("--")(arg) && Str.includes("i")(arg),
    ),
  );

const matchesMutator = (program: string, args: readonly string[]): boolean => {
  if (SHELL_MUTATORS.has(program)) {
    return true;
  }
  if (program === "sed") {
    return isSedInPlace(args);
  }
  return program === "git" && Option.exists(Arr.head(args), (sub) => GIT_MUTATORS.has(sub));
};

const isMutatingSimple = ({ words }: Simple): boolean =>
  Option.exists(programOf(words), (program) => matchesMutator(program.name, program.args));

const tokenTouchesPrinciple = (token: string): boolean => {
  if (isPrinciplePath(token)) {
    return true;
  }
  const eqIndex = Str.indexOf("=")(token);
  if (Option.isSome(eqIndex)) {
    return isPrinciplePath(Str.slice(eqIndex.value + ONE)(token));
  }
  return false;
};

const simpleTouchesPrinciple = (simple: Simple): boolean =>
  pipe(simple.redirectTargets, Arr.some(isPrinciplePath)) ||
  (isMutatingSimple(simple) && pipe(simple.words, Arr.some(tokenTouchesPrinciple)));

const shellTouches = (command: string): boolean =>
  Arr.some(allSimpleCommands(command), simpleTouchesPrinciple);

export const touchesPrinciple = (call: ToolCall): boolean => {
  if (FILE_TOOLS.has(call.toolName)) {
    return isPrinciplePath(pathOf(call));
  }
  if (isGithubWrite(call.toolName)) {
    return pipe(pushedPathsOf(call), Arr.some(isPrinciplePath));
  }
  return call.toolName === "Bash" && shellTouches(commandOf(call));
};
