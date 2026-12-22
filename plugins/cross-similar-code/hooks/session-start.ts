import { defineHook, runHook } from "@r_masseater/agent-effect-plugins";
import { leaveRunning } from "@r_masseater/node-repo/process";
import { Effect } from "effect";

/**
 * @hime5 cross-similar-code.hooks-session-start.session-start
 * @internal
 */
export const sessionStart = defineHook({
  entry: import.meta.url,
  on: { SessionStart: {} },
  run: () => leaveRunning(new URL("./install.ts", import.meta.url)).pipe(Effect.map(() => ({}))),
});

if (import.meta.main) {
  runHook(sessionStart, "cross-similar-code");
}
