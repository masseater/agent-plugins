import { expect, describe, it } from "@effect/vitest";
import { Effect, Exit, Schema } from "effect";

import { isAntigravityInput } from "./antigravity-input-guard.ts";
import { AntigravityHooksFileSchema } from "./hooks-file.ts";
import { AntigravityInputSchema } from "./inputs.ts";
import { AntigravityManifestSchema, MANIFEST_SCHEMA_URL } from "./manifest.ts";
import { AntigravityOutputSchema } from "./outputs.ts";

/** @hime5 agent-effect-plugins.test.antigravity-schemas.unknown */
const UNKNOWN = { addedLater: "x" };

/** @hime5 agent-effect-plugins.test.antigravity-schemas.conversation */
const conversation = {
  cwd: "/workspace/project",
  conversationId: "ec33ebf9-0cba-4100-8142-c61503f6c587",
  workspacePaths: ["/workspace/project"],
  transcriptPath: "/logs/transcript.jsonl",
  artifactDirectoryPath: "/artifacts",
  modelName: "gemini-3.6-flash-medium",
};

/** @hime5 agent-effect-plugins.test.antigravity-schemas.tool-call */
const toolCall = {
  id: "toolu_01",
  name: "run_command",
  args: { CommandLine: "npm test", WaitMsBeforeAsync: 5000 },
};

/** @hime5 agent-effect-plugins.test.antigravity-schemas.inputs */
const INPUTS = [
  { ...conversation, hookEventName: "SessionStart" },
  { ...conversation, hookEventName: "PreToolUse", toolCall, stepIdx: 19 },
  { ...conversation, hookEventName: "PostToolUse", toolCall, stepIdx: 5, error: "" },
  {
    ...conversation,
    hookEventName: "PreInvocation",
    invocationNum: 3,
    initialNumSteps: 10,
    lastUserInput: "Fix the failing unit test",
  },
  {
    ...conversation,
    hookEventName: "Stop",
    executionNum: 0,
    terminationReason: "NO_TOOL_CALL",
    error: "",
    fullyIdle: true,
    continuationActive: false,
  },
];

const decodeInput = Schema.decodeUnknownEffect(AntigravityInputSchema);

/** @hime5 agent-effect-plugins.test.antigravity-schemas.reads-each-input */
const readsEachInput = Effect.gen(function* readsEachInput() {
  const decoded = yield* Effect.forEach(INPUTS, (input) => decodeInput(input), { concurrency: 1 });

  expect(decoded).toStrictEqual(INPUTS);
});

/** @hime5 agent-effect-plugins.test.antigravity-schemas.drops-unknown-input-fields */
const dropsUnknownInputFields = Effect.gen(function* dropsUnknownInputFields() {
  const input = { ...conversation, hookEventName: "PreToolUse", toolCall };
  const decoded = yield* decodeInput({
    ...input,
    ...UNKNOWN,
    toolCall: { ...toolCall, ...UNKNOWN },
  });

  expect(decoded).toStrictEqual(input);
});

/** @hime5 agent-effect-plugins.test.antigravity-schemas.keeps-every-argument */
const keepsEveryArgument = Effect.gen(function* keepsEveryArgument() {
  const args = { ...toolCall.args, ...UNKNOWN };
  const decoded = yield* decodeInput({
    hookEventName: "PreToolUse",
    toolCall: { ...toolCall, args },
  });

  expect(decoded).toStrictEqual({
    hookEventName: "PreToolUse",
    toolCall: { ...toolCall, args },
  });
});

/** @hime5 agent-effect-plugins.test.antigravity-schemas.rejects-a-broken-input */
const rejectsABrokenInput = Effect.gen(function* rejectsABrokenInput() {
  const unnamed = yield* Effect.exit(decodeInput(conversation));
  const nameless = yield* Effect.exit(
    decodeInput({ hookEventName: "PreToolUse", toolCall: { id: "t" } }),
  );

  expect([Exit.isFailure(unnamed), Exit.isFailure(nameless)]).toStrictEqual([true, true]);
});

/** @hime5 agent-effect-plugins.test.antigravity-schemas.handler */
const handler = { type: "command", command: "node ./hooks/guard.ts", timeout: 10 };

/** @hime5 agent-effect-plugins.test.antigravity-schemas.drops-unknown-hooks-file-fields */
const dropsUnknownHooksFileFields = Effect.gen(function* dropsUnknownHooksFileFields() {
  const noisy = { ...handler, ...UNKNOWN };
  const decoded = yield* Schema.decodeUnknownEffect(AntigravityHooksFileSchema)({
    guard: {
      ...UNKNOWN,
      enabled: false,
      PreToolUse: [{ ...UNKNOWN, matcher: "run_command", hooks: [noisy] }],
      Stop: [noisy],
    },
  });

  expect(decoded).toStrictEqual({
    guard: {
      enabled: false,
      PreToolUse: [{ matcher: "run_command", hooks: [handler] }],
      Stop: [handler],
    },
  });
});

/** @hime5 agent-effect-plugins.test.antigravity-schemas.drops-unknown-manifest-fields */
const dropsUnknownManifestFields = Effect.gen(function* dropsUnknownManifestFields() {
  const manifest = {
    $schema: MANIFEST_SCHEMA_URL,
    name: "guard",
    version: "1.2.0",
    author: { name: "A" },
    keywords: ["hooks"],
  };
  const decoded = yield* Schema.decodeUnknownEffect(AntigravityManifestSchema)({
    ...manifest,
    ...UNKNOWN,
    author: { ...manifest.author, ...UNKNOWN },
  });

  expect(decoded).toStrictEqual(manifest);
});

/** @hime5 agent-effect-plugins.test.antigravity-schemas.outputs */
const OUTPUTS = [
  {},
  { decision: "deny", reason: "no" },
  { decision: "continue", reason: "Not done yet" },
  { injectSteps: [{ systemMessage: { systemMessage: "Remember to lint" } }] },
  {
    injectSteps: [{ errorMessage: { userMessage: "Prompt blocked by policy." } }],
    terminationBehavior: "terminate",
  },
];

/** @hime5 agent-effect-plugins.test.antigravity-schemas.reads-each-output */
const readsEachOutput = Effect.gen(function* readsEachOutput() {
  const decode = Schema.decodeUnknownEffect(AntigravityOutputSchema);
  const decoded = yield* Effect.forEach(OUTPUTS, (output) => decode({ ...output, ...UNKNOWN }), {
    concurrency: 1,
  });
  const undecided = yield* Effect.exit(decode({ decision: "maybe" }));

  expect(decoded).toStrictEqual(OUTPUTS);
  expect(Exit.isFailure(undecided)).toBe(true);
});

describe("the schemas of Antigravity", () => {
  it("knows its inputs by hookEventName", () => {
    expect([
      isAntigravityInput({ ...conversation, hookEventName: "Stop" }),
      isAntigravityInput(conversation),
    ]).toStrictEqual([true, false]);
  });

  it.effect("read the input of each event", () => readsEachInput);

  it.effect("drop the input fields they do not know", () => dropsUnknownInputFields);

  it.effect("keep every argument of a tool call", () => keepsEveryArgument);

  it.effect("reject an input without an event or a tool name", () => rejectsABrokenInput);

  it.effect("drop the hooks file fields they do not know", () => dropsUnknownHooksFileFields);

  it.effect("drop the manifest fields they do not know", () => dropsUnknownManifestFields);

  it.effect("read each answer without the fields they do not know", () => readsEachOutput);
});
