import { addContext, defineHook, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import { Array as Arr, Effect, Layer, Option, Record as Rec } from "effect";
import { Digest } from "effect/crypto";

import {
  TRANSLATED_FIELDS,
  activeDisplayConfig,
  pruneMessages,
  sessionsStore,
} from "./lib/index.ts";

/** @hime5 sarashina-equipment.hooks.session-start.reminder */
const REMINDER =
  "Japanese display mode (sarashina-equipment) is on for this session. Write every message to the user in plain, " +
  "complete English sentences, one sentence or list item per line, with code, paths and identifiers in " +
  "backticks. Hooks translate it into Japanese via Sarashina3.2 translate before the user sees it: your " +
  `terminal text and these tool inputs: ${Arr.join(Rec.keys(TRANSLATED_FIELDS), ", ")}. ` +
  "Everything else keeps its usual language: files, code comments, commit messages, PR titles and " +
  "bodies, and tool inputs not listed here. When sarashina-equipment refuses a call and hands you its " +
  "translated input, call the tool again with that input. Read the user's Japanese directly. " +
  "`/sarashina-equipment:do-display off` turns this off.";

/**
 * @hime5 sarashina-equipment.hooks.session-start.session-start
 * @internal
 */
export const sessionStart = defineHook({
  entry: import.meta.url,
  on: { SessionStart: {} },
  run: (input) =>
    Effect.gen(function* starting() {
      yield* pruneMessages().pipe(Effect.ignore);
      const activeConfig = yield* activeDisplayConfig(input.session_id);
      if (Option.isNone(activeConfig)) {
        return {};
      }
      return addContext("SessionStart", REMINDER);
    }),
});

if (import.meta.main) {
  runHookWithServices(sessionStart, {
    serviceName: "sarashina-equipment",
    services: Layer.mergeAll(Digest.layerWebCrypto, sessionsStore),
  });
}
