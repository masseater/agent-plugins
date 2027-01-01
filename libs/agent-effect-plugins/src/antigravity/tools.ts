import { Array as Arr, Option, Predicate, Record, String as Str, pipe } from "effect";

/** @hime5 agent-effect-plugins.tools.claude-mcp-prefix */
const MCP_PREFIX = "mcp__";

/** @hime5 agent-effect-plugins.tools.claude-mcp-separator */
const MCP_SEPARATOR = "__";

/** @hime5 agent-effect-plugins.tools.eager-mcp-prefix */
const EAGER_MCP_PREFIX = "mcp_";

/** @hime5 agent-effect-plugins.tools.lazy-mcp-tool */
const LAZY_MCP = "call_mcp_tool";

/** @hime5 agent-effect-plugins.tools.any-eager-mcp-matcher */
const ANY_EAGER_MCP = "mcp_.*";

/** @hime5 agent-effect-plugins.tools.antigravity-names */
const NAMES: Readonly<Record<string, readonly string[]>> = {
  Bash: ["run_command"],
  Read: ["read_file"],
  Write: ["write_file"],
  Edit: ["edit_file"],
  WebSearch: ["search_web"],
  AskUserQuestion: ["ask_question"],
  Skill: ["lookup_skill", "lookup_skills"],
};

/** @hime5 agent-effect-plugins.tools.claude-names */
const CLAUDE_NAMES: Readonly<Record<string, string>> = {
  run_command: "Bash",
  read_file: "Read",
  write_file: "Write",
  edit_file: "Edit",
  search_web: "WebSearch",
  ask_question: "AskUserQuestion",
  lookup_skill: "Skill",
  lookup_skills: "Skill",
};

/** @hime5 agent-effect-plugins.tools.known-claude-tools */
export const KNOWN_CLAUDE_TOOLS: readonly string[] = Record.keys(NAMES);

/** @hime5 agent-effect-plugins.tools.start */
const START = 0;

/** @hime5 agent-effect-plugins.tools.first-line */
const FIRST_LINE = 1;

/** @hime5 agent-effect-plugins.tools.inclusive */
const INCLUSIVE = 1;

/** @hime5 agent-effect-plugins.tools.eager-mcp-separator */
const EAGER_MCP_SEPARATOR = "_";

const mcpPartsOf = (tool: string): Option.Option<readonly [string, string]> => {
  if (!Str.startsWith(MCP_PREFIX)(tool)) {
    return Option.none();
  }
  const rest = Str.slice(MCP_PREFIX.length)(tool);
  return pipe(
    Str.indexOf(MCP_SEPARATOR)(rest),
    Option.flatMap((at) => {
      const server = Str.slice(START, at)(rest);
      const name = Str.slice(at + MCP_SEPARATOR.length)(rest);
      return Option.liftPredicate(
        [server, name] as const,
        () => Str.isNonEmpty(server) && Str.isNonEmpty(name),
      );
    }),
  );
};

export const antigravityToolsOf = (tool: string): readonly string[] =>
  pipe(
    Record.get(NAMES, tool),
    Option.orElse(() =>
      pipe(
        mcpPartsOf(tool),
        Option.map(([server, name]) => [LAZY_MCP, `${EAGER_MCP_PREFIX}${server}_${name}`]),
      ),
    ),
    Option.getOrElse((): readonly string[] => []),
  );

/** @hime5 agent-effect-plugins.tools.any-mcp-tool */
export const ANY_MCP_TOOL: readonly string[] = [LAZY_MCP, ANY_EAGER_MCP];

const stringArg = (args: Readonly<Record<string, unknown>>, key: string): string =>
  pipe(
    Record.get(args, key),
    Option.filter((value): value is string => typeof value === "string"),
    Option.getOrElse(() => ""),
  );

const numberArg = (args: Readonly<Record<string, unknown>>, key: string): Option.Option<number> =>
  pipe(Record.get(args, key), Option.filter(Predicate.isNumber));

const claudeMcpName = (server: string, name: string): string =>
  `${MCP_PREFIX}${server}${MCP_SEPARATOR}${name}`;

const eagerMcpNames = (tool: string): readonly string[] => {
  if (!Str.startsWith(EAGER_MCP_PREFIX)(tool) || Str.startsWith(MCP_PREFIX)(tool)) {
    return [];
  }
  const words = pipe(tool, Str.slice(EAGER_MCP_PREFIX.length), Str.split(EAGER_MCP_SEPARATOR));
  return pipe(
    words,
    Arr.map((_word, at) => {
      const server = pipe(words, Arr.take(at), Arr.join(EAGER_MCP_SEPARATOR));
      const name = pipe(words, Arr.drop(at), Arr.join(EAGER_MCP_SEPARATOR));
      return Option.liftPredicate(
        claudeMcpName(server, name),
        () => Str.isNonEmpty(server) && Str.isNonEmpty(name),
      );
    }),
    Arr.getSomes,
  );
};

const eagerMcpName = (
  tool: string,
  accepts: Predicate.Predicate<string>,
): Option.Option<string> => {
  const names = eagerMcpNames(tool);
  return pipe(
    Arr.findFirst(names, accepts),
    Option.orElse(() => Arr.head(names)),
  );
};

export const claudeToolOf = (
  tool: string,
  args: Readonly<Record<string, unknown>>,
  accepts: Predicate.Predicate<string>,
): string => {
  if (tool === LAZY_MCP) {
    return claudeMcpName(stringArg(args, "ServerName"), stringArg(args, "ToolName"));
  }
  return pipe(
    Record.get(CLAUDE_NAMES, tool),
    Option.orElse(() => eagerMcpName(tool, accepts)),
    Option.getOrElse(() => tool),
  );
};

const defined = (entries: Readonly<Record<string, unknown>>): Readonly<Record<string, unknown>> =>
  pipe(entries, Record.filter(Predicate.isNotUndefined));

const objectArg = (
  args: Readonly<Record<string, unknown>>,
  key: string,
): Readonly<Record<string, unknown>> =>
  pipe(
    Record.get(args, key),
    Option.filter(
      (value): value is Readonly<Record<string, unknown>> =>
        typeof value === "object" && value !== null && !Arr.isArray(value),
    ),
    Option.getOrElse(() => ({})),
  );

const linesOf = (
  args: Readonly<Record<string, unknown>>,
): Readonly<{ offset: number | undefined; limit: number | undefined }> => {
  const start = numberArg(args, "StartLine");
  const first = Option.getOrElse(start, () => FIRST_LINE);
  const limit = pipe(
    numberArg(args, "EndLine"),
    Option.filter((last) => last >= first),
    Option.map((last) => last - first + INCLUSIVE),
  );
  return { offset: Option.getOrUndefined(start), limit: Option.getOrUndefined(limit) };
};

export const claudeToolInputOf = (
  tool: string,
  args: Readonly<Record<string, unknown>>,
): Readonly<Record<string, unknown>> => {
  switch (tool) {
    case "run_command": {
      return { command: stringArg(args, "CommandLine") };
    }
    case "read_file": {
      return defined({ file_path: stringArg(args, "Path"), ...linesOf(args) });
    }
    case "write_file": {
      return { file_path: stringArg(args, "Path"), content: stringArg(args, "Content") };
    }
    case "edit_file": {
      return {
        file_path: stringArg(args, "Path"),
        old_string: stringArg(args, "Target"),
        new_string: stringArg(args, "Replacement"),
      };
    }
    case LAZY_MCP: {
      return objectArg(args, "Arguments");
    }
    default: {
      return args;
    }
  }
};
