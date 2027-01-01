import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import {
  Array as Arr,
  ConfigProvider,
  Effect,
  FileSystem,
  Logger,
  MutableRef,
  Schema,
} from "effect";

import { addContext, defineHook, deny } from "#/claude/index.ts";

import { handleHook } from "./run-hook.ts";

const { written } = hookTest;

const decodeJson = Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Unknown));

/** @hime5 agent-effect-plugins.test.run-antigravity.conversation */
const conversation = { conversationId: "c1", transcriptPath: "/t.jsonl", cwd: "/repo" };

/** @hime5 agent-effect-plugins.test.run-antigravity.named-push */
const namedPush = defineHook({
  entry: "file:///plugin/hooks/named-push.ts",
  on: { PreToolUse: { tools: ["mcp__my_server__push"] } },
  run: ({ tool_name: tool }) => Effect.succeed(deny(tool)),
});

/** @hime5 agent-effect-plugins.test.run-antigravity.finds-a-server-with-an-underscore */
const findsAServerWithAnUnderscore = Effect.gen(function* findsAServerWithAnUnderscore() {
  const toolCall = { id: "t", name: "mcp_my_server_push", args: {} };
  const text = yield* written(
    { ...conversation, hookEventName: "PreToolUse", toolCall },
    handleHook(namedPush),
  );
  const answer = yield* decodeJson(text);

  expect(answer).toStrictEqual({ decision: "deny", reason: "mcp__my_server__push" });
});

/** @hime5 agent-effect-plugins.test.run-antigravity.repeat */
const repeat = defineHook({
  entry: "file:///plugin/hooks/repeat.ts",
  on: { UserPromptSubmit: {} },
  run: ({ prompt }) => Effect.succeed(addContext("UserPromptSubmit", prompt)),
});

/** @hime5 agent-effect-plugins.test.run-antigravity.prompted */
const prompted = {
  ...conversation,
  hookEventName: "PreInvocation",
  lastUserInput: "hi",
  invocationNum: 0,
};

/** @hime5 agent-effect-plugins.test.run-antigravity.says-that-the-prompts-cannot-be-kept */
const saysThatThePromptsCannotBeKept = Effect.gen(function* saysThatThePromptsCannotBeKept() {
  const fs = yield* FileSystem.FileSystem;
  const occupied = yield* fs.makeTempFileScoped({ prefix: "agent-effect-plugins-" });
  const logs = MutableRef.make<readonly unknown[]>([]);
  const logger = Logger.make(({ logLevel, fiber }) => {
    const entry = { logLevel, toStderr: fiber.getRef(Logger.LogToStderr) };
    MutableRef.update(logs, Arr.append(entry));
  });
  const answer = yield* written(prompted, handleHook(repeat)).pipe(
    Effect.flatMap(decodeJson),
    Effect.provideService(Logger.CurrentLoggers, new Set([logger])),
    Effect.provideService(
      ConfigProvider.ConfigProvider,
      ConfigProvider.fromUnknown({ XDG_CACHE_HOME: occupied }),
    ),
  );

  expect(answer).toStrictEqual({ injectSteps: [{ systemMessage: { systemMessage: "hi" } }] });
  expect(MutableRef.get(logs)).toStrictEqual([{ logLevel: "Warn", toStderr: true }]);
});

layer(nodeServices)("handle an event of Antigravity", (test) => {
  test.effect(
    "finds the tool of an MCP server whose name has an underscore",
    () => findsAServerWithAnUnderscore,
  );

  test.effect("runs a prompt hook and warns when the last prompt cannot be kept", () =>
    saysThatThePromptsCannotBeKept.pipe(Effect.scoped),
  );
});
