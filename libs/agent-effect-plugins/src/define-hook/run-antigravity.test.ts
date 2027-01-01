import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, Schema } from "effect";

import { defineHook, deny } from "#/claude/index.ts";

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

layer(nodeServices)("handle an event of Antigravity", (test) => {
  test.effect(
    "finds the tool of an MCP server whose name has an underscore",
    () => findsAServerWithAnUnderscore,
  );
});
