import { defineHook, deny, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import { Array as Arr, Effect, Option, pipe } from "effect";
import { Digest } from "effect/crypto";

import {
  GUARDED_TOOLS,
  enteredTool,
  gatewayGuard,
  generatedGuard,
  hookBypassGuard,
  MISSING,
  blocksWithoutPrinciples,
  principlesPresent,
  toolCallOf,
} from "./lib/index.ts";
import type { HookOutput, ToolCall } from "./lib/index.ts";

const principlesGuard = Effect.fn(function* principlesGuard(call: ToolCall, cwd: string) {
  if (!blocksWithoutPrinciples(call)) {
    return Option.none<HookOutput>();
  }
  const present = yield* principlesPresent(cwd);
  return Option.liftPredicate(deny(MISSING), () => !present);
});

const decided = Effect.fn(function* decided(call: ToolCall, cwd: string) {
  const pure = pipe(
    [hookBypassGuard, gatewayGuard, generatedGuard],
    Arr.findFirst((guard) => guard(call)),
  );
  if (Option.isSome(pure)) {
    return pure;
  }
  return yield* principlesGuard(call, cwd);
});

/**
 * @hime5 mstyle.hooks.pre-tool-guard.pre-tool-guard
 * @internal
 */
export const preToolGuard = defineHook({
  entry: import.meta.url,
  command: ["hooks/generated/pre-tool-guard.js"],
  onFailure: "block",
  on: { PreToolUse: { matcher: GUARDED_TOOLS } },
  run: (input) =>
    Effect.gen(function* guarding() {
      const guarded = yield* decided(toolCallOf(input), input.cwd);
      if (Option.isSome(guarded)) {
        return guarded.value;
      }
      return yield* enteredTool(input);
    }),
});

if (import.meta.main) {
  runHookWithServices(preToolGuard, { serviceName: "mstyle", services: Digest.layerWebCrypto });
}
