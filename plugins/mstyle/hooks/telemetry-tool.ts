import { defineHook, runHook } from "@r_masseater/agent-effect-plugins";
import { Effect, Option } from "effect";

import { nowIso, quietly, append, destination, toolEvent, fieldsOf } from "./lib/index.ts";

/**
 * @hime5 mstyle.hooks.telemetry-tool.telemetry-tool
 * @internal
 */
export const telemetryTool = defineHook({
  entry: import.meta.url,
  command: ["hooks/generated/telemetry-tool.js"],
  on: {
    PostToolUse: { matcher: "^(Read|Write|Edit|MultiEdit|NotebookEdit|Bash|Glob|Grep|Skill)$" },
  },
  run: Effect.fn(
    function* run(input) {
      const to = yield* destination();
      if (Option.isNone(to)) {
        return;
      }
      const at = yield* nowIso;
      const event = yield* toolEvent(
        { tool_name: input.tool_name, tool_input: fieldsOf(input.tool_input), cwd: input.cwd },
        at,
      );
      yield* Option.match(event, {
        onNone: () => Effect.void,
        onSome: (found) => append(input.session_id, found),
      });
    },
    (effect) => quietly(effect),
    Effect.as({}),
  ),
});

if (import.meta.main) {
  runHook(telemetryTool, "mstyle");
}
