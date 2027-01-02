import { deny } from "@r_masseater/agent-effect-plugins";
import { launchesIn } from "@r_masseater/agent-effect-plugins-kit/shell";
import { checkCommand } from "block-no-verify";
import { Array as Arr, Option, Result, String as Str, pipe } from "effect";

import { commandOf, editedFile, pathSegments } from "./call-target.ts";
import type { HookOutput, ToolCall } from "./tool-call.ts";

type Launch = ReturnType<typeof launchesIn>[number];

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.reason-head */
export const REASON_HEAD =
  "git フックの迂回は禁止されている。pre-commit や pre-push の verify が落ちたら、迂回せずに落ちた原因を直して正規に通すこと。ネットワークの許可やメモリなど環境の都合で落ちるときも、その環境を直す。";

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.runtime-reason */
const RUNTIME_REASON =
  "git が実行するフックの実体（.git/hooks、.vite-hooks/_、.husky/_、hooks-init.sh）は書き換えない。Vite+ が vp config で生成する。";

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.inline-code-reason */
const INLINE_CODE_REASON =
  "git フックのファイルを、node や python3 などに渡したコードから触らない。読むなら Read か cat を使い、フックの中身を変えるなら Edit か Write で変えてコミットに含める。";

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.rule */
type Rule = (call: ToolCall) => Option.Option<string>;

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.vite-plus-skips */
const VITE_PLUS_SKIPS: ReadonlySet<string> = new Set(["VP_GIT_HOOKS=0", "VITE_GIT_HOOKS=0"]);

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.variable-setters */
const VARIABLE_SETTERS: ReadonlySet<string> = new Set([
  "export",
  "declare",
  "typeset",
  "readonly",
  "local",
]);

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.text-searchers */
const TEXT_SEARCHERS: ReadonlySet<string> = new Set(["grep", "egrep", "fgrep"]);

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.interpreters */
const INTERPRETERS: ReadonlySet<string> = new Set([
  "python",
  "python3",
  "node",
  "perl",
  "ruby",
  "bun",
  "deno",
  "php",
]);

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.inline-code-flags */
const INLINE_CODE_FLAGS: ReadonlySet<string> = new Set([
  "-e",
  "-c",
  "-p",
  "-r",
  "--eval",
  "--print",
]);

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.string-quote */
const STRING_QUOTE = /["'`]/u;

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.plain-word */
const PLAIN_WORD = /^[\w@%+=:,./-]+$/u;

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.assigned-name */
const ASSIGNED_NAME = /^\w+$/u;

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.github-git-resources */
const GITHUB_GIT_RESOURCES: ReadonlySet<string> = new Set([
  "refs",
  "commits",
  "trees",
  "blobs",
  "tags",
]);

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.gh-write-flags */
const GH_WRITE_FLAGS: ReadonlySet<string> = new Set([
  "-f",
  "-F",
  "--field",
  "--raw-field",
  "--input",
]);

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.curl-exact-data-flags */
const CURL_EXACT_DATA_FLAGS: ReadonlySet<string> = new Set(["-d", "--json", "-T", "--upload-file"]);
/** @hime5 mstyle.hooks.lib.hook-bypass-guard.method-flags */
const METHOD_FLAGS: ReadonlySet<string> = new Set(["-X", "--method"]);
/** @hime5 mstyle.hooks.lib.hook-bypass-guard.github-api-host */
const GITHUB_API_HOST = "api.github.com";
/** @hime5 mstyle.hooks.lib.hook-bypass-guard.get */
const GET = "GET";
/** @hime5 mstyle.hooks.lib.hook-bypass-guard.delete */
const DELETE = "DELETE";
/** @hime5 mstyle.hooks.lib.hook-bypass-guard.post */
const POST = "POST";
/** @hime5 mstyle.hooks.lib.hook-bypass-guard.number-base */
const NUMBER_BASE = 1;

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.step */
const STEP = 1;

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.final-offset */
const FINAL_OFFSET = 1;

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.passed-count */
const PASSED_COUNT = 1;

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.github-mcp-write-suffixes */
const GITHUB_MCP_WRITE_SUFFIXES: readonly string[] = [
  "__create_or_update_file",
  "__delete_file",
  "__push_files",
];

/** @hime5 mstyle.hooks.lib.hook-bypass-guard.tail-segments */
const TAIL_SEGMENTS = 2;
/** @hime5 mstyle.hooks.lib.hook-bypass-guard.parent-offset */
const PARENT_OFFSET = -2;
/** @hime5 mstyle.hooks.lib.hook-bypass-guard.closing-offset */
const CLOSING_OFFSET = -1;
/** @hime5 mstyle.hooks.lib.hook-bypass-guard.resource-offset */
const RESOURCE_OFFSET = 3;
/** @hime5 mstyle.hooks.lib.hook-bypass-guard.sub-resource-offset */
const SUB_RESOURCE_OFFSET = 4;
/** @hime5 mstyle.hooks.lib.hook-bypass-guard.heads-offset */
const HEADS_OFFSET = 5;

const hasConsecutiveSegments = (
  segments: readonly string[],
  first: string,
  second: string,
): boolean => {
  for (let index = 0; index + NUMBER_BASE < segments.length; index += STEP) {
    if (segments[index] === first && segments[index + NUMBER_BASE] === second) {
      return true;
    }
  }
  return false;
};

const endsWithSegments = (segments: readonly string[], first: string, second: string): boolean =>
  segments.length >= TAIL_SEGMENTS &&
  segments.at(PARENT_OFFSET) === first &&
  segments.at(CLOSING_OFFSET) === second;

const isGitHookOrInit = (segments: readonly string[]): boolean =>
  hasConsecutiveSegments(segments, ".git", "hooks") ||
  endsWithSegments(segments, "vite-plus", "hooks-init.sh") ||
  endsWithSegments(segments, "husky", "init.sh");

const isHookFile = (file: string): boolean => {
  const segments = pathSegments(file);
  return (
    isGitHookOrInit(segments) ||
    Arr.contains(segments, ".vite-hooks") ||
    Arr.contains(segments, ".husky")
  );
};

const isHookRuntimeFile = (file: string): boolean => {
  const segments = pathSegments(file);
  return (
    isGitHookOrInit(segments) ||
    hasConsecutiveSegments(segments, ".vite-hooks", "_") ||
    hasConsecutiveSegments(segments, ".husky", "_")
  );
};

const apiPathnameSegments = (arg: string): readonly string[] => {
  if (URL.canParse(arg)) {
    return pathSegments(new URL(arg).pathname);
  }
  return pipe(
    arg,
    Str.split("?"),
    Arr.head,
    Option.getOrElse(() => arg),
    pathSegments,
  );
};

const isGithubWritePath = (arg: string): boolean => {
  const segments = apiPathnameSegments(arg);
  for (let index = 0; index + RESOURCE_OFFSET < segments.length; index += STEP) {
    if (segments[index] === "repos") {
      const resource = segments[index + RESOURCE_OFFSET];
      if (resource === "contents") {
        return true;
      }
      if (
        resource === "git" &&
        Option.exists(Arr.get(segments, index + SUB_RESOURCE_OFFSET), (subResource) =>
          GITHUB_GIT_RESOURCES.has(subResource),
        )
      ) {
        return true;
      }
    }
  }
  return false;
};

const isBranchRef = (arg: string): boolean => {
  const segments = apiPathnameSegments(arg);
  for (let index = 0; index + HEADS_OFFSET < segments.length; index += STEP) {
    if (
      segments[index] === "repos" &&
      segments[index + RESOURCE_OFFSET] === "git" &&
      segments[index + SUB_RESOURCE_OFFSET] === "refs" &&
      segments[index + HEADS_OFFSET] === "heads"
    ) {
      return true;
    }
  }
  return false;
};

const isCurlDataFlag = (arg: string): boolean =>
  CURL_EXACT_DATA_FLAGS.has(arg) || Str.startsWith("--data")(arg);

const isGithubMcpWrite = (toolName: string): boolean => {
  const lower = Str.toLowerCase(toolName);
  return (
    Str.startsWith("mcp__")(lower) &&
    Str.includes("github")(lower) &&
    pipe(
      GITHUB_MCP_WRITE_SUFFIXES,
      Arr.some((suffix) => Str.endsWith(suffix)(lower)),
    )
  );
};

const anyMatches = (values: readonly string[], test: (value: string) => boolean): boolean =>
  pipe(values, Arr.some(test));

const assignmentsOf = ({ program, args, words }: Launch): readonly string[] => {
  if (Str.isEmpty(program)) {
    return words;
  }
  if (VARIABLE_SETTERS.has(program)) {
    return args;
  }
  return Arr.take(words, words.length - args.length - FINAL_OFFSET);
};

const setsVitePlusSkip = (launch: Launch): boolean =>
  anyMatches(assignmentsOf(launch), (word) => VITE_PLUS_SKIPS.has(word));

const writes =
  (isProtected: (file: string) => boolean) =>
  ({ written }: Launch): boolean =>
    anyMatches(written, isProtected);

const separateMethod = (args: readonly string[]): Option.Option<string> =>
  pipe(
    Arr.findFirstIndex(args, (arg) => METHOD_FLAGS.has(arg)),
    Option.flatMap((at) => Arr.get(args, at + ADJACENT_OFFSET)),
  );

const joinedMethod = (args: readonly string[]): Option.Option<string> =>
  pipe(
    args,
    Arr.findFirst((arg) => {
      if (Str.startsWith("-X")(arg) && arg.length > "-X".length) {
        return Option.some(Str.slice("-X".length)(arg));
      }
      if (Str.startsWith("--method=")(arg) && arg.length > "--method=".length) {
        return Option.some(Str.slice("--method=".length)(arg));
      }
      return Option.none();
    }),
  );

const methodOf = (args: readonly string[], sendsData: boolean): string =>
  pipe(
    separateMethod(args),
    Option.orElse(() => joinedMethod(args)),
    Option.map(Str.toUpperCase),
    Option.getOrElse(() => {
      if (sendsData) {
        return POST;
      }
      return GET;
    }),
  );

const writesUnverifiedContent =
  (method: string) =>
  (arg: string): boolean =>
    isGithubWritePath(arg) && !(method === DELETE && isBranchRef(arg));

const ghWrites = (args: readonly string[]): boolean => {
  const rest = Arr.drop(args, PASSED_COUNT);
  const method = methodOf(
    rest,
    anyMatches(rest, (arg) => GH_WRITE_FLAGS.has(arg)),
  );
  return method !== GET && anyMatches(rest, writesUnverifiedContent(method));
};

const curlWrites = (args: readonly string[]): boolean => {
  const method = methodOf(args, anyMatches(args, isCurlDataFlag));
  return (
    method !== GET &&
    anyMatches(
      args,
      (arg) => Str.includes(GITHUB_API_HOST)(arg) && writesUnverifiedContent(method)(arg),
    )
  );
};

const writesGithubContents = ({ program, args }: Launch): boolean => {
  if (program === "gh" && Option.contains(Arr.head(args), "api")) {
    return ghWrites(args);
  }
  return program === "curl" && curlWrites(args);
};

const inlineCodeOf = ({ program, args }: Launch): readonly string[] => {
  if (!INTERPRETERS.has(program)) {
    return [];
  }
  return pipe(
    args,
    Arr.filterMap((arg, index) =>
      pipe(
        Arr.get(args, index - ADJACENT_OFFSET),
        Option.filter((flag) => INLINE_CODE_FLAGS.has(flag)),
        Option.as(arg),
        Option.match({ onNone: () => Result.failVoid, onSome: Result.succeed }),
      ),
    ),
  );
};

const namesHookFile = (code: string): boolean =>
  pipe(Str.split(STRING_QUOTE)(code), Arr.some(isHookFile));

const inlineCodeTouchesHook = (launch: Launch): boolean =>
  pipe(inlineCodeOf(launch), Arr.some(namesHookFile));

const SHELL_RULES: readonly (readonly [(launch: Launch) => boolean, string])[] = [
  [setsVitePlusSkip, "VP_GIT_HOOKS=0 と VITE_GIT_HOOKS=0 は Vite+ の git フックを止める。"],
  [writes(isHookRuntimeFile), RUNTIME_REASON],
  [
    writes(isHookFile),
    "git フックのファイル（.vite-hooks、.git/hooks、.husky、hooks-init.sh）をシェルで消したり書き換えたりすると、フックが動かなくなる。フックの中身を変えるなら Edit か Write で変え、コミットに含める。",
  ],
  [inlineCodeTouchesHook, INLINE_CODE_REASON],
  [
    writesGithubContents,
    "GitHub API でファイルや ref を直接書き込むと、ローカルの pre-commit と pre-push を通らない。git でコミットして push すること。",
  ],
];

const quoted = (text: string): string => {
  if (PLAIN_WORD.test(text)) {
    return text;
  }
  return `'${Str.replaceAll("'", `'\\''`)(text)}'`;
};

const shellWord = (word: string): string => {
  const [name, ...value] = Str.split("=")(word);
  if (ASSIGNED_NAME.test(name) && Arr.isReadonlyArrayNonEmpty(value)) {
    return `${name}=${quoted(Arr.join(value, "="))}`;
  }
  return quoted(word);
};

const beforeSubstitution = (word: string): string => Arr.headNonEmpty(Str.split("$(")(word));

const shellLine = ({ words }: Launch): string =>
  pipe(
    words,
    Arr.map((word) => shellWord(beforeSubstitution(word))),
    Arr.join(" "),
  );

const readsProgramFromStdin = ({ program, args }: Launch): boolean =>
  INTERPRETERS.has(program) && pipe(args, Arr.every(Str.startsWith("-")));

const checkedTexts = (command: string): readonly string[] => {
  const launches = launchesIn(command);
  const lines = pipe(
    launches,
    Arr.filter(({ program }) => !TEXT_SEARCHERS.has(program)),
    Arr.map(shellLine),
  );
  if (pipe(launches, Arr.some(readsProgramFromStdin))) {
    return [...lines, command];
  }
  return lines;
};

const checkedBypass = (text: string): ReturnType<typeof checkCommand> =>
  checkCommand(Str.replaceAll("$", "")(text));

const bypassFlags: Rule = (call) =>
  pipe(
    commandOf(call),
    Option.flatMap((command) =>
      pipe(
        checkedTexts(command),
        Arr.map(checkedBypass),
        Arr.findFirst((result) => result.blocked),
      ),
    ),
    Option.map((result) =>
      Option.getOrElse(
        Option.fromNullishOr(result.reason),
        () => "git フックを迂回するコマンドである。",
      ),
    ),
  );

const brokenRule = (launches: readonly Launch[]): Option.Option<string> =>
  pipe(
    Arr.findFirst(SHELL_RULES, ([test]) =>
      pipe(
        launches,
        Arr.some((launch) => test(launch)),
      ),
    ),
    Option.map(([, reason]) => reason),
  );

const shellRules: Rule = (call) =>
  pipe(commandOf(call), Option.map(launchesIn), Option.flatMap(brokenRule));

const stdinCode: Rule = (call) =>
  pipe(
    commandOf(call),
    Option.filter((command) => pipe(launchesIn(command), Arr.some(readsProgramFromStdin))),
    Option.filter(namesHookFile),
    Option.as(INLINE_CODE_REASON),
  );

const hookRuntimeWrite: Rule = (call) =>
  Option.liftPredicate(RUNTIME_REASON, () => Option.exists(editedFile(call), isHookRuntimeFile));

const githubMcpWrite: Rule = ({ toolName }) =>
  Option.liftPredicate(
    "GitHub の MCP ツールでファイルを直接書き込むと、ローカルの pre-commit と pre-push を通らない。git でコミットして push すること。",
    () => isGithubMcpWrite(toolName),
  );

const RULES: readonly Rule[] = [
  bypassFlags,
  shellRules,
  stdinCode,
  hookRuntimeWrite,
  githubMcpWrite,
];

export const findBypass = (call: ToolCall): Option.Option<string> =>
  pipe(
    RULES,
    Arr.findFirst((rule) => rule(call)),
  );

export const hookBypassGuard = (call: ToolCall): Option.Option<HookOutput> =>
  pipe(
    findBypass(call),
    Option.map((detail) => deny(`${REASON_HEAD}\n${detail}`)),
  );
