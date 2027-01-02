import { Effect, Option, Record as Rec } from "effect";

import { autoOn } from "./auto-on.ts";
import { isOn } from "./store.ts";
import { TRANSLATED_FIELDS } from "./translated-fields.ts";

/** @hime5 plamo-ja.hooks.lib.hook.tool-use */
export type ToolUse = Readonly<{ session_id: string; tool_name: string; tool_input: unknown }>;

/** @internal */
export const isActive = Effect.fn(function* isActive(sessionId: string) {
  const defaultOn = yield* autoOn;
  return yield* isOn(sessionId, defaultOn);
});

/** @hime5 plamo-ja.hooks.lib.hook.tool-call */
export interface ToolCall {
  readonly input: ToolUse;
  readonly paths: readonly string[];
}

export const toolCall = (input: ToolUse): Option.Option<ToolCall> =>
  Option.map(Rec.get(TRANSLATED_FIELDS, input.tool_name), (paths) => ({ input, paths }));
