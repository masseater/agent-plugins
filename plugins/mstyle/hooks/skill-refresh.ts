import { addContext, defineHook, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import { Effect, Option } from "effect";
import { Digest } from "effect/crypto";

import { refreshedSkills } from "./lib/index.ts";

/**
 * @hime5 mstyle.hooks.skill-refresh.skill-refresh
 * @internal
 */
export const skillRefresh = defineHook({
  entry: import.meta.url,
  command: ["hooks/generated/skill-refresh.js"],
  on: { UserPromptSubmit: {} },
  run: (input) =>
    refreshedSkills(input).pipe(
      Effect.map((text) =>
        Option.match(text, {
          onNone: () => ({}),
          onSome: (context) => addContext("UserPromptSubmit", context),
        }),
      ),
      Effect.tapError((failure) => Effect.logError(`mstyle skill-refresh: ${String(failure)}`)),
      Effect.orElseSucceed(() => ({})),
    ),
});

if (import.meta.main) {
  runHookWithServices(skillRefresh, {
    serviceName: "mstyle",
    services: Digest.layerWebCrypto,
  });
}
