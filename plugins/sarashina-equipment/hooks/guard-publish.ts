import {
  addContext,
  defineHook,
  deny,
  runHookWithServices,
} from "@r_masseater/agent-effect-plugins";
import { Duration, Effect, Layer, Option } from "effect";
import { Digest } from "effect/crypto";

import {
  extractPublishContent,
  formatGuardCategories,
  guardCacheStore,
  guardText,
  loadConfig,
  pruneGuardCache,
  readGuardCache,
  writeGuardCache,
} from "./lib/index.ts";
import type { GuardVerdict } from "./lib/index.ts";

/** @hime5 sarashina-equipment.hooks.guard-publish.timeout-seconds */
const TIMEOUT_SECONDS = 15;

const denyMessage = (
  target: string,
  verdict: Extract<GuardVerdict, { readonly status: "unsafe" }>,
): string =>
  `sarashina3-guard が公開対象（${target}）に有害カテゴリを検知した: ${formatGuardCategories(verdict.categories)}。` +
  "該当箇所を書き直してから再実行すること。";

const inspectOrFetch = Effect.fn(function* inspectOrFetch(
  apiKey: Option.Option<string>,
  text: string,
) {
  yield* pruneGuardCache().pipe(Effect.ignore({ log: "Debug" }));
  const cached = yield* readGuardCache(text).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => Option.none()),
  );
  if (Option.isSome(cached)) {
    return cached.value;
  }
  const result = yield* guardText({ apiKey, timeout: Duration.seconds(TIMEOUT_SECONDS) }, text);
  yield* writeGuardCache(text, result).pipe(Effect.ignore({ log: "Debug" }));
  return result;
});

const evaluatePublish = Effect.fn(function* evaluatePublish(toolName: string, toolInput: unknown) {
  const config = yield* loadConfig();
  if (!config.enablePublishGuard || Option.isNone(config.apiKey)) {
    return {};
  }
  const extracted = extractPublishContent(toolName, toolInput);
  if (Option.isNone(extracted)) {
    return {};
  }
  const verdict = yield* inspectOrFetch(config.apiKey, extracted.value.text);
  if (verdict.status === "unsafe") {
    return deny(denyMessage(extracted.value.target, verdict));
  }
  return {};
});

/**
 * @hime5 sarashina-equipment.hooks.guard-publish.guard-publish
 * @internal
 */
export const guardPublish = defineHook({
  entry: import.meta.url,
  on: {
    PreToolUse: {
      matcher: String.raw`^(Bash|mcp__hearthbot__post_message|mcp__hearthbot__edit_message)$|^mcp__.*github.*__(create_pull_request|create_issue|create_release)$`,
    },
  },
  run: (input) =>
    evaluatePublish(input.tool_name, input.tool_input).pipe(
      Effect.match({
        onFailure: (error) =>
          addContext(
            "PreToolUse",
            `sarashina-equipment: sarashina3-guard 検査をスキップした（${String(error)}）`,
          ),
        onSuccess: (output) => output,
      }),
    ),
});

if (import.meta.main) {
  runHookWithServices(guardPublish, {
    serviceName: "sarashina-equipment",
    services: Layer.mergeAll(Digest.layerWebCrypto, guardCacheStore),
  });
}
