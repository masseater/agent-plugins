import { defineHook, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import { Console, Duration, Effect, Layer, Option, Record as Rec } from "effect";
import { Digest } from "effect/crypto";

import {
  LangSchema,
  TranslateDirectionSchema,
  activeDisplayConfig,
  emptyDisplayState,
  readMessage,
  sessionsStore,
  translateMarkdown,
  translateText,
  writeMessage,
} from "./lib/index.ts";
import type { DisplayState, TranslateStyle } from "./lib/index.ts";

/** @hime5 sarashina-equipment.hooks.translate-display.timeout-seconds */
const TIMEOUT_SECONDS = 30;
/** @hime5 sarashina-equipment.hooks.translate-display.empty-size */
const EMPTY_SIZE = 0;

type DisplayInput = Parameters<
  ReturnType<typeof defineHook<{ MessageDisplay: Readonly<{ matcher?: string }> }>>["run"]
>[0];

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.translate-display.delta-translate-request */
interface DeltaTranslateRequest {
  readonly input: DisplayInput;
  readonly state: DisplayState;
  readonly apiKey: Option.Option<string>;
  readonly style: TranslateStyle;
}

const translateDelta = Effect.fn(function* translateDelta(req: DeltaTranslateRequest) {
  const callOptions = { apiKey: req.apiKey, timeout: Duration.seconds(TIMEOUT_SECONDS) };
  const rendered = yield* translateMarkdown(
    req.input.delta,
    { initialFence: req.state.openFence, direction: TranslateDirectionSchema.enums.enToJa },
    (text) =>
      translateText(callOptions, {
        text,
        source_lang: LangSchema.enums.en,
        target_lang: LangSchema.enums.ja,
        style: req.style,
      }),
  );
  if (rendered.failed.length > EMPTY_SIZE) {
    yield* Console.error(
      `sarashina-equipment: ${rendered.failed.length} line(s) failed to translate; showing original text.`,
    );
  }
  const nextChunks = Rec.set(req.state.translatedChunks, String(req.input.index), rendered.text);
  yield* writeMessage(req.input.message_id, {
    openFence: rendered.fence,
    translatedChunks: nextChunks,
  }).pipe(Effect.ignore({ log: "Debug" }));
  return rendered.text;
});

/**
 * @hime5 sarashina-equipment.hooks.translate-display.translate-display
 * @internal
 */
export const translateDisplay = defineHook({
  entry: import.meta.url,
  on: { MessageDisplay: {} },
  run: Effect.fn(
    function* run(input) {
      const configOpt = yield* activeDisplayConfig(input.session_id);
      if (Option.isNone(configOpt)) {
        return {};
      }
      const state = yield* readMessage(input.message_id).pipe(
        Effect.tapError(Effect.logDebug),
        Effect.orElseSucceed(() => emptyDisplayState),
      );
      const cached = Rec.get(state.translatedChunks, String(input.index));
      const shown = yield* Option.match(cached, {
        onNone: () =>
          translateDelta({
            input,
            state,
            apiKey: configOpt.value.apiKey,
            style: configOpt.value.translateStyle,
          }),
        onSome: Effect.succeed,
      });
      return {
        hookSpecificOutput: {
          hookEventName: "MessageDisplay" as const,
          displayContent: shown,
        },
      };
    },
    Effect.orElseSucceed(() => ({})),
  ),
});

if (import.meta.main) {
  runHookWithServices(translateDisplay, {
    serviceName: "sarashina-equipment",
    services: Layer.mergeAll(Digest.layerWebCrypto, sessionsStore),
  });
}
