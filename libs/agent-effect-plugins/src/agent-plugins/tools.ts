import { Array as Arr, Match, Option, Predicate, Record, String as Str, pipe } from "effect";

import { claudeToolInputOf, claudeToolOf } from "#/antigravity/index.ts";

import { profileOf } from "./inputs.ts";
import type { FileOperation, PortableInput, ToolProfile } from "./inputs.ts";

/** @hime5 agent-effect-plugins.agent-plugins-tools.fields */
type Fields = Readonly<Record<string, unknown>>;

/** @hime5 agent-effect-plugins.agent-plugins-tools.claude-call */
type ClaudeCall = Readonly<{ tool_name: string; tool_input: unknown }>;

/** @hime5 agent-effect-plugins.agent-plugins-tools.mcp-prefix */
const MCP_PREFIX = "mcp__";

/** @hime5 agent-effect-plugins.agent-plugins-tools.antigravity-arguments */
const ANTIGRAVITY_ARGUMENTS: Readonly<Record<string, string>> = {
  run_command: "CommandLine",
  read_file: "Path",
  write_file: "Path",
  edit_file: "Path",
  call_mcp_tool: "ServerName",
};

const isFields = (value: unknown): value is Fields =>
  Predicate.isObject(value) && !Arr.isArray(value);

const hasAntigravityArguments = (tool: string, args: Fields): boolean =>
  pipe(
    Record.get(ANTIGRAVITY_ARGUMENTS, tool),
    Option.match({ onNone: () => true, onSome: (key) => Predicate.hasProperty(args, key) }),
  );

const nativeCallOf = (
  { tool_name: tool = "", tool_input: given }: PortableInput,
  accepts: Predicate.Predicate<string>,
): ClaudeCall =>
  pipe(
    Option.liftPredicate(given, isFields),
    Option.filter((args) => hasAntigravityArguments(tool, args)),
    Option.match({
      onNone: () => ({ tool_name: tool, tool_input: given }),
      onSome: (args) => ({
        tool_name: claudeToolOf(tool, args, accepts),
        tool_input: claudeToolInputOf(tool, args),
      }),
    }),
  );

const fieldsOf = ({ tool_input: given }: ClaudeCall): Fields =>
  Option.getOrElse(Option.liftPredicate(given, isFields), () => ({}));

const mcpToolOf = ({ tool_name: tool }: ClaudeCall, name: string): string =>
  pipe(
    Option.liftPredicate(tool, Str.startsWith(MCP_PREFIX)),
    Option.getOrElse(() => `${MCP_PREFIX}${tool}__${name}`),
  );

const edited = (fields: Fields, path: string): ClaudeCall => ({
  tool_name: "Edit",
  tool_input: { old_string: "", new_string: "", ...fields, file_path: path },
});

const written = (fields: Fields, path: string): ClaudeCall => ({
  tool_name: "Write",
  tool_input: { content: "", ...fields, file_path: path },
});

const modifiedBy = (fields: Fields): ((operation: FileOperation) => readonly ClaudeCall[]) =>
  Match.type<FileOperation>().pipe(
    Match.discriminatorsExhaustive("kind")({
      edit: ({ path }) => [edited(fields, path)],
      write: ({ path }) => [written(fields, path)],
      delete: ({ path }) => [edited(fields, path)],
      move: ({ from, to }) => [edited(fields, from), written(fields, to)],
    }),
  );

const profiledCallsOf = (native: ClaudeCall, profile: ToolProfile): readonly ClaudeCall[] => {
  const fields = fieldsOf(native);
  return Match.value(profile).pipe(
    Match.discriminatorsExhaustive("name")({
      mcp: ({ input: { name, arguments: given } }): readonly ClaudeCall[] => [
        { tool_name: mcpToolOf(native, name), tool_input: given },
      ],
      shell: ({ input }) => [
        { tool_name: "Bash", tool_input: { ...fields, command: input.command } },
      ],
      "file.read": ({ input }) => [
        { tool_name: "Read", tool_input: { ...fields, file_path: input.path } },
      ],
      "file.modify": ({ input }) => pipe(input.operations, Arr.flatMap(modifiedBy(fields))),
      "web.fetch": ({ input }) => [
        { tool_name: "WebFetch", tool_input: { prompt: "", ...fields, url: input.url } },
      ],
      "web.search": ({ input }) =>
        pipe(
          input.queries,
          Arr.map((query) => ({ tool_name: "WebSearch", tool_input: { ...fields, query } })),
        ),
    }),
  );
};

export const claudeCallsOf = (
  input: PortableInput,
  accepts: Predicate.Predicate<string>,
): readonly ClaudeCall[] => {
  const native = nativeCallOf(input, accepts);
  return Option.match(profileOf(input), {
    onNone: () => [native],
    onSome: (profile) => profiledCallsOf(native, profile),
  });
};
