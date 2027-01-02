import { addContext, deny } from "@r_masseater/agent-effect-plugins";
import { Effect, Option } from "effect";

import { refreshedSkills } from "./skill-refresh/index.ts";
import type { RefreshedCall } from "./skill-refresh/index.ts";
import { unreadReason } from "./style-gate/index.ts";
import type { GatedCall } from "./style-gate/index.ts";
import type { HookOutput } from "./tool-call.ts";

/** @hime5 mstyle.hooks.lib.tool-entry.fail-open-after */
const FAIL_OPEN_AFTER = "10 seconds";

/** @hime5 mstyle.hooks.lib.tool-entry.guarded */
const GUARDED = String.raw`(Bash|Write|Edit|MultiEdit|NotebookEdit)$|mcp__.*github.*__(create_or_update_file|delete_file|push_files)$`;

/** @hime5 mstyle.hooks.lib.tool-entry.guarded-tools */
export const GUARDED_TOOLS = `^(${GUARDED})`;

/** @hime5 mstyle.hooks.lib.tool-entry.other-tools */
export const OTHER_TOOLS = `^(?!${GUARDED})`;

const failOpen = <Failure, Needs>(
  name: string,
  effect: Effect.Effect<Option.Option<string>, Failure, Needs>,
): Effect.Effect<Option.Option<string>, never, Needs> =>
  effect.pipe(
    Effect.timeout(FAIL_OPEN_AFTER),
    Effect.catchCause((cause) =>
      Effect.logError(`mstyle ${name}`, cause).pipe(Effect.as(Option.none<string>())),
    ),
  );

/** @internal */
export const enteredTool = Effect.fn(function* enteredTool(input: GatedCall & RefreshedCall) {
  const unread = yield* failOpen("style-gate", unreadReason(input));
  if (Option.isSome(unread)) {
    return deny(unread.value);
  }
  const context = yield* failOpen("refreshed-skills", refreshedSkills(input));
  return Option.match(context, {
    onNone: (): HookOutput => ({}),
    onSome: (text): HookOutput => addContext("PreToolUse", text),
  });
});
