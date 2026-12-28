import { defineHook, runHook } from "@r_masseater/agent-effect-plugins";
import { Effect, Option, Predicate } from "effect";

import { keepPending, nowIso, sessionKind, withoutImages } from "./lib/index.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.record.plugin */
const PLUGIN = "cpe-claude-project-expander";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.record.on */
const ON = { PostToolUse: {} } as const;

type Input = Parameters<ReturnType<typeof defineHook<typeof ON>>["run"]>[0];

const inputOf = (input: unknown): Readonly<Record<string, unknown>> =>
  Option.getOrElse(Option.liftPredicate(input, Predicate.isReadonlyObject), () => ({}));

const recorded = Effect.fn(function* recorded(input: Input) {
  const kind = yield* sessionKind();
  if (kind !== "coordinator" || Predicate.isNotUndefined(input.agent_id)) {
    return;
  }
  const at = yield* nowIso;
  yield* keepPending(input.session_id, input.tool_use_id, {
    _tag: "Tool",
    at,
    name: input.tool_name,
    input: inputOf(input.tool_input),
    result: withoutImages(input.tool_response),
    failed: false,
  });
});

/**
 * @internal
 * @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.record.record-hook
 */
export const recordHook = defineHook({
  entry: import.meta.url,
  command: ["hooks/generated/record.js"],
  async: true,
  on: ON,
  run: (input) =>
    recorded(input).pipe(
      Effect.tapError((failure) => Effect.logError(`${PLUGIN} record: ${String(failure)}`)),
      Effect.ignore,
      Effect.as({}),
    ),
});

if (import.meta.main) {
  runHook(recordHook, PLUGIN);
}
