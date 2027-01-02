import { defineHook, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import { Array as Arr, Effect, Layer } from "effect";
import { Digest } from "effect/crypto";

import {
  RewriteSchema,
  extractFieldTexts,
  isDisplayOn,
  loadConfig,
  rewriteMode,
  sessionsStore,
  setRewriteMode,
  translatedPathsFor,
  wasIssued,
} from "./lib/index.ts";

const markRewriteOkIfIssued = Effect.fn(function* markRewriteOkIfIssued(
  sessionId: string,
  toolInput: unknown,
  paths: readonly string[],
) {
  const mode = yield* rewriteMode(sessionId).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => RewriteSchema.enums.unknown),
  );
  if (mode !== RewriteSchema.enums.unknown) {
    return;
  }
  const issued = yield* wasIssued(sessionId, extractFieldTexts(toolInput, paths)).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => false),
  );
  if (issued) {
    yield* setRewriteMode(sessionId, RewriteSchema.enums.ok).pipe(Effect.ignore({ log: "Debug" }));
  }
});

/**
 * @hime5 sarashina-equipment.hooks.record-tool-input.record-tool-input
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
  run: Effect.fn(function* run(input) {
    const paths = translatedPathsFor(input.tool_name);
    if (Arr.isReadonlyArrayEmpty(paths)) {
      return {};
    }
    const config = yield* loadConfig();
    const active = yield* isDisplayOn(input.session_id, config.enableDisplayTranslate).pipe(
      Effect.tapError(Effect.logDebug),
      Effect.orElseSucceed(() => false),
    );
    if (active) {
      yield* markRewriteOkIfIssued(input.session_id, input.tool_input, paths);
    }
    return {};
  }),
});

if (import.meta.main) {
  runHookWithServices(recordToolInput, {
    serviceName: "sarashina-equipment",
    services: Layer.mergeAll(Digest.layerWebCrypto, sessionsStore),
  });
}
