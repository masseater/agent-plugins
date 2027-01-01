import { defineHook, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import { Effect } from "effect";
import { Digest } from "effect/crypto";

import { OTHER_TOOLS, enteredTool } from "./lib/index.ts";

const isOther = (toolName: string): boolean => new RegExp(OTHER_TOOLS, "u").test(toolName);

/**
 * @hime5 mstyle.hooks.pre-tool-style.pre-tool-style
 * @internal
 */
export const preToolStyle = defineHook({
  entry: import.meta.url,
  command: ["hooks/generated/pre-tool-style.js"],
  on: { PreToolUse: { matcher: OTHER_TOOLS } },
  run: (input) =>
    Effect.gen(function* entering() {
      if (!isOther(input.tool_name)) {
        return {};
      }
      return yield* enteredTool(input);
    }),
});

if (import.meta.main) {
  runHookWithServices(preToolStyle, { serviceName: "mstyle", services: Digest.layerWebCrypto });
}
