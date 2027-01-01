import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, Option, Schema, String as Str, pipe } from "effect";

import type { PortableEvent } from "#/agent-plugins/index.ts";
import { addContext, allow, defineHook, deny } from "#/claude/index.ts";
import type { HookOutput } from "#/claude/index.ts";

import { handleHook } from "./run-hook.ts";

const { written } = hookTest;

/** @hime5 agent-effect-plugins.test.agent-plugins.base */
const base = { session_id: "s", cwd: "/repo" };

const decodeJson = Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Unknown));

const answerOf = (text: string): Effect.Effect<Option.Option<unknown>, Schema.SchemaError> =>
  pipe(Option.liftPredicate(text, Str.isNonEmpty), Option.map(decodeJson), Effect.transposeOption);

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

/** @hime5 agent-effect-plugins.test.agent-plugins.show */
const show = defineHook({
  entry: "file:///plugin/hooks/show.ts",
  on: { PostToolUse: {} },
  run: ({ tool_name: tool, tool_input: given, tool_response: response }) =>
    encodeJson([tool, given, response]).pipe(Effect.map((text) => addContext("PostToolUse", text))),
});

/** @hime5 agent-effect-plugins.test.agent-plugins.shown */
type Shown = readonly unknown[];

const decodeShown = Schema.decodeUnknownEffect(
  Schema.fromJsonString(Schema.Struct({ additional_context: Schema.String })),
);

const shownFor = Effect.fn(function* shownFor(call: object) {
  const event = { ...base, hook_event_name: "PostToolUse", tool_use_id: "t", tool_result: "raw" };
  const text = yield* written({ ...event, ...call }, handleHook(show));
  const { additional_context: context } = yield* decodeShown(text);
  return yield* Effect.forEach(Str.split("\n\n")(context), (part) => decodeJson(part), {
    concurrency: 1,
  });
});

/** @hime5 agent-effect-plugins.test.agent-plugins.call-case */
type CallCase = Readonly<{ call: object; shown: readonly Shown[] }>;

/** @hime5 agent-effect-plugins.test.agent-plugins.file-operations */
const OPERATIONS = [
  { kind: "write", path: "/new" },
  { kind: "edit", path: "/old" },
  { kind: "move", from: "/old", to: "/moved" },
  { kind: "delete", path: "/gone" },
];

/** @hime5 agent-effect-plugins.test.agent-plugins.call-cases */
const CALL_CASES: readonly CallCase[] = [
  {
    call: {
      tool_name: "RunCommand",
      tool_input: { cmd: "npm test" },
      tool_profile: {
        name: "shell",
        input: { command: "npm test" },
        result: { output: "ok", exit_code: 0 },
      },
    },
    shown: [["Bash", { cmd: "npm test", command: "npm test" }, { output: "ok", exit_code: 0 }]],
  },
  {
    call: {
      tool_name: "view",
      tool_input: { target: "a" },
      tool_profile: { name: "file.read", input: { path: "/a" }, result: { error: "none" } },
    },
    shown: [["Read", { target: "a", file_path: "/a" }, { error: "none" }]],
  },
  {
    call: {
      tool_name: "apply_patch",
      tool_input: "*** Begin Patch",
      tool_profile: { name: "file.modify", input: { operations: OPERATIONS }, result: {} },
    },
    shown: [
      ["Write", { content: "", file_path: "/new" }, {}],
      ["Edit", { old_string: "", new_string: "", file_path: "/old" }, {}],
      ["Edit", { old_string: "", new_string: "", file_path: "/old" }, {}],
      ["Write", { content: "", file_path: "/moved" }, {}],
      ["Edit", { old_string: "", new_string: "", file_path: "/gone" }, {}],
    ],
  },
  {
    call: {
      tool_name: "search",
      tool_input: {},
      tool_profile: {
        name: "web.search",
        input: { queries: ["one", "two"] },
        result: { items: [] },
      },
    },
    shown: [
      ["WebSearch", { query: "one" }, { items: [] }],
      ["WebSearch", { query: "two" }, { items: [] }],
    ],
  },
  {
    call: {
      tool_name: "fetch",
      tool_input: {},
      tool_profile: { name: "web.fetch", input: { url: "https://a.example" } },
    },
    shown: [["WebFetch", { prompt: "", url: "https://a.example" }, "raw"]],
  },
  {
    call: {
      tool_name: "github-push",
      tool_input: { native: true },
      tool_profile: { name: "mcp", input: { name: "push", arguments: { force: true } } },
    },
    shown: [["mcp__github-push__push", { force: true }, "raw"]],
  },
  {
    call: {
      tool_name: "call_mcp_tool",
      tool_input: { ServerName: "github", ToolName: "push", Arguments: { force: true } },
    },
    shown: [["mcp__github__push", { force: true }, "raw"]],
  },
  {
    call: { tool_name: "read_file", tool_input: { Path: "/a", StartLine: 5, EndLine: 9 } },
    shown: [["Read", { file_path: "/a", offset: 5, limit: 5 }, "raw"]],
  },
  {
    call: { tool_name: "run_command", tool_input: { CommandLine: "ls" } },
    shown: [["Bash", { command: "ls" }, "raw"]],
  },
  {
    call: { tool_name: "run_command", tool_input: { cmd: "ls" } },
    shown: [["run_command", { cmd: "ls" }, "raw"]],
  },
  {
    call: {
      tool_name: "paint",
      tool_input: "a cat",
      tool_profile: { name: "com.example.paint", input: { subject: "a cat" } },
    },
    shown: [["paint", "a cat", "raw"]],
  },
];

/** @hime5 agent-effect-plugins.test.agent-plugins.reads-each-tool-profile */
const readsEachToolProfile = Effect.gen(function* readsEachToolProfile() {
  const shown = yield* Effect.forEach(CALL_CASES, ({ call }) => shownFor(call), {
    concurrency: 1,
  });

  expect(shown).toStrictEqual(
    pipe(
      CALL_CASES,
      Arr.map((item) => item.shown),
    ),
  );
});

/** @hime5 agent-effect-plugins.test.agent-plugins.answer-case */
type AnswerCase = Readonly<{
  event: PortableEvent;
  output: HookOutput<PortableEvent>;
  fields?: object;
  answer: Option.Option<object>;
}>;

/** @hime5 agent-effect-plugins.test.agent-plugins.asking */
const ASKING: HookOutput<"PreToolUse"> = {
  hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask" },
};

/** @hime5 agent-effect-plugins.test.agent-plugins.rewriting */
const REWRITING: HookOutput<"PreToolUse"> = {
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: "allow",
    updatedInput: { command: "ls" },
  },
};

/** @hime5 agent-effect-plugins.test.agent-plugins.block */
const BLOCK = { decision: "block" as const, reason: "run the tests" };

/** @hime5 agent-effect-plugins.test.agent-plugins.answer-cases */
const ANSWER_CASES: readonly AnswerCase[] = [
  {
    event: "SessionStart",
    output: addContext("SessionStart", "rules"),
    answer: Option.some({ additional_context: "rules" }),
  },
  { event: "SessionStart", output: addContext("SessionStart", ""), answer: Option.none() },
  {
    event: "UserPromptSubmit",
    output: addContext("UserPromptSubmit", "rules"),
    answer: Option.some({ additional_context: "rules" }),
  },
  {
    event: "UserPromptSubmit",
    output: { continue: false, stopReason: "not now" },
    answer: Option.some({ decision: "deny", reason: "not now" }),
  },
  {
    event: "PreToolUse",
    output: deny("no rm"),
    answer: Option.some({ decision: "deny", reason: "no rm" }),
  },
  {
    event: "PreToolUse",
    output: { decision: "block" },
    answer: Option.some({
      decision: "deny",
      reason: "A hook of a plugin stopped this without giving a reason.",
    }),
  },
  { event: "PreToolUse", output: allow("safe"), answer: Option.some({ decision: "allow" }) },
  { event: "PreToolUse", output: REWRITING, answer: Option.none() },
  { event: "PreToolUse", output: ASKING, answer: Option.none() },
  { event: "PreToolUse", output: {}, answer: Option.none() },
  {
    event: "PostToolUse",
    output: { ...addContext("PostToolUse", "note"), ...BLOCK },
    answer: Option.some({ additional_context: "note\n\nrun the tests" }),
  },
  {
    event: "Stop",
    output: BLOCK,
    fields: { continuation_active: false },
    answer: Option.some({ decision: "continue", reason: "run the tests" }),
  },
  {
    event: "Stop",
    output: BLOCK,
    fields: { continuation_active: true },
    answer: Option.none(),
  },
];

const answerFor = Effect.fn(function* answerFor({ event, output, fields }: AnswerCase) {
  const text = yield* written(
    { ...base, hook_event_name: event, prompt: "hi", tool_name: "x", tool_input: {}, ...fields },
    handleHook(
      defineHook({
        entry: "file:///plugin/hooks/answer.ts",
        on: { SessionStart: {}, UserPromptSubmit: {}, PreToolUse: {}, PostToolUse: {}, Stop: {} },
        run: () => Effect.succeed(output),
      }),
    ),
  );
  return yield* answerOf(text);
});

/** @hime5 agent-effect-plugins.test.agent-plugins.answers-each-event */
const answersEachEvent = Effect.gen(function* answersEachEvent() {
  const answers = yield* Effect.forEach(ANSWER_CASES, answerFor, { concurrency: 1 });

  expect(answers).toStrictEqual(
    pipe(
      ANSWER_CASES,
      Arr.map(({ answer }) => answer),
    ),
  );
});

/** @hime5 agent-effect-plugins.test.agent-plugins.keep-secret */
const keepSecret = defineHook({
  entry: "file:///plugin/hooks/keep-secret.ts",
  on: { PreToolUse: { tools: ["Edit", "Write"] } },
  run: ({ tool_input: { file_path: file } }) => {
    if (file === "/secret") {
      return Effect.succeed(deny("secret"));
    }
    return Effect.succeed(allow("open"));
  },
});

/** @hime5 agent-effect-plugins.test.agent-plugins.stop-push */
const stopPush = defineHook({
  entry: "file:///plugin/hooks/stop-push.ts",
  on: { PreToolUse: { tools: ["Bash", "mcp__my_server__push"] } },
  run: ({ tool_name: tool }) => Effect.succeed(deny(tool)),
});

/** @hime5 agent-effect-plugins.test.agent-plugins.finds-a-server-with-an-underscore */
const findsAServerWithAnUnderscore = Effect.gen(function* findsAServerWithAnUnderscore() {
  const call = { ...base, hook_event_name: "PreToolUse", tool_use_id: "t", tool_input: {} };
  const push = yield* written({ ...call, tool_name: "mcp_my_server_push" }, handleHook(stopPush));
  const pull = yield* written({ ...call, tool_name: "mcp_my_server_pull" }, handleHook(stopPush));
  const own = yield* written({ ...call, tool_name: "mcp__my_server__push" }, handleHook(stopPush));
  const answers = yield* Effect.forEach([push, pull, own], answerOf, { concurrency: 1 });

  expect(answers).toStrictEqual([
    Option.some({ decision: "deny", reason: "mcp__my_server__push" }),
    Option.none(),
    Option.some({ decision: "deny", reason: "mcp__my_server__push" }),
  ]);
});

const modifying = (paths: readonly string[], kind: string): object => ({
  ...base,
  hook_event_name: "PreToolUse",
  tool_use_id: "t",
  tool_name: "apply_patch",
  tool_input: "",
  tool_profile: {
    name: "file.modify",
    input: {
      operations: pipe(
        paths,
        Arr.map((path) => ({ kind, path })),
      ),
    },
  },
});

const decided = Effect.fn(function* decided(input: object) {
  const text = yield* written(input, handleHook(keepSecret));
  return yield* answerOf(text);
});

/** @hime5 agent-effect-plugins.test.agent-plugins.decides-the-whole-call */
const decidesTheWholeCall = Effect.gen(function* decidesTheWholeCall() {
  const mixed = yield* decided(modifying(["/open", "/secret"], "edit"));
  const open = yield* decided(modifying(["/open", "/other"], "write"));
  const unlisted = yield* decided({
    ...base,
    hook_event_name: "PreToolUse",
    tool_name: "Read",
    tool_input: { file_path: "/secret" },
  });
  const otherEvent = yield* decided({ ...base, hook_event_name: "SessionStart" });

  expect([mixed, open, unlisted, otherEvent]).toStrictEqual([
    Option.some({ decision: "deny", reason: "secret" }),
    Option.some({ decision: "allow" }),
    Option.none(),
    Option.none(),
  ]);
});

layer(nodeServices)("handle an event of Agent Plugins", (test) => {
  test.effect(
    "gives the hook the Claude Code call that a tool profile stands for",
    () => readsEachToolProfile,
  );

  test.effect("answers each event in its own shape, or with nothing", () => answersEachEvent);

  test.effect(
    "finds the tool of an MCP server whose name has an underscore",
    () => findsAServerWithAnUnderscore,
  );

  test.effect("decides a call that changes several files as one", () => decidesTheWholeCall);
});
