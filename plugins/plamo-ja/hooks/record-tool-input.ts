import { defineHook, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import { Effect, Layer, Option } from "effect";
import { Digest } from "effect/crypto";

import {
  isActive,
  toolCall,
  Rewrite,
  rewriteMode,
  setRewriteMode,
  wasIssued,
  fieldTexts,
  sessions,
} from "./lib/index.ts";

const modeUnknown = Effect.fn(function* modeUnknown(sessionId: string) {
  const active = yield* isActive(sessionId);
  if (!active) {
    return false;
  }
  const mode = yield* rewriteMode(sessionId);
  return mode === Rewrite.enums.unknown;
});

/**
 * @hime5 plamo-ja.hooks.record-tool-input.record-tool-input
 * @internal
 */
export const recordToolInput = defineHook({
  entry: import.meta.url,
  on: {
    PostToolUse: {
      tools: [
        "AskUserQuestion",
        "mcp__hearthbot__post_message",
        "mcp__hearthbot__edit_message",
        "mcp__hearthbot__update_progress_checklist",
      ],
    },
  },
  run: (hookInput) =>
    Effect.gen(function* recording() {
      const call = toolCall(hookInput);
      if (Option.isNone(call)) {
        return {};
      }
      const { input, paths } = call.value;
      const sessionId = input.session_id;
      const unknown = yield* modeUnknown(sessionId);
      const issued = yield* Effect.when(
        wasIssued(sessionId, fieldTexts(input.tool_input, paths)),
        Effect.succeed(unknown),
      );
      yield* Effect.when(
        setRewriteMode(sessionId, Rewrite.enums.ok),
        issued.pipe(Option.contains(true), Effect.succeed),
      );
      return {};
    }),
});

if (import.meta.main) {
  runHookWithServices(recordToolInput, {
    serviceName: "plamo-ja",
    services: Layer.mergeAll(Digest.layerWebCrypto, sessions),
  });
}
