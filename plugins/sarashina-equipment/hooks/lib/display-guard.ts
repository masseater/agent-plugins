import { Effect, Option } from "effect";

import { loadConfig } from "./config.ts";
import type { EquipmentConfig } from "./config.ts";
import { isDisplayOn } from "./store.ts";

/** @internal */
export const activeDisplayConfig = Effect.fn(function* activeDisplayConfig(sessionId: string) {
  const config: EquipmentConfig = yield* loadConfig();
  if (Option.isNone(config.apiKey)) {
    return Option.none<EquipmentConfig>();
  }
  const active = yield* isDisplayOn(sessionId, config.enableDisplayTranslate).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => false),
  );
  if (!active) {
    return Option.none<EquipmentConfig>();
  }
  return Option.some(config);
});
