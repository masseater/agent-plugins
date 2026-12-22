import { defineHook, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import { Console, Effect, Layer, Option, Record as Rec } from "effect";
import { Digest } from "effect/crypto";

import {
  settingsIn,
  isActive,
  readMessage,
  writeMessage,
  renderLines,
  splitLines,
  batchTranslator,
  sessions,
} from "./lib/index.ts";
import type { MessageState } from "./lib/index.ts";

type Input = Parameters<
  ReturnType<typeof defineHook<{ MessageDisplay: Readonly<{ matcher?: string }> }>>["run"]
>[0];

const translated = Effect.fn(function* translated(input: Input, state: MessageState) {
  const settings = yield* settingsIn(Option.none());
  const batch = batchTranslator({ sessionId: input.session_id, settings }, (failure) =>
    Console.error(
      `plamo-ja: translation failed; showing the original text: ${String(failure.cause)}`,
    ),
  );
  const rendered = yield* renderLines(splitLines(input.delta), state.fence, batch);
  yield* writeMessage(input.message_id, {
    fence: rendered.fence,
    done: { ...state.done, [String(input.index)]: rendered.text },
  });
  return rendered.text;
});

/**
 * @hime5 plamo-ja.hooks.translate-display.translate-display
 * @internal
 */
export const translateDisplay = defineHook({
  entry: import.meta.url,
  on: { MessageDisplay: {} },
  run: (input) =>
    Effect.gen(function* displaying() {
      if (!(yield* isActive(input.session_id))) {
        return {};
      }
      const state = yield* readMessage(input.message_id);
      const shown = yield* Option.match(Rec.get(state.done, String(input.index)), {
        onNone: () => translated(input, state),
        onSome: Effect.succeed,
      });
      return { hookSpecificOutput: { hookEventName: "MessageDisplay", displayContent: shown } };
    }),
});

if (import.meta.main) {
  runHookWithServices(translateDisplay, {
    serviceName: "plamo-ja",
    services: Layer.mergeAll(Digest.layerWebCrypto, sessions),
  });
}
