import { defineHook, deny, runHook } from "@r_masseater/agent-effect-plugins";
import { Effect, Option, String as Str } from "effect";

import {
  loadReads,
  mergeReads,
  readsChanged,
  saveReads,
  readsStyleNow,
  styleRequirement,
  readsUsecaseNow,
  usecaseRequirement,
  readTranscriptReads,
} from "./lib/index.ts";
import type { Reads, HookOutput } from "./lib/index.ts";

type Input = Parameters<
  ReturnType<typeof defineHook<{ PreToolUse: Readonly<{ matcher?: string }> }>>["run"]
>[0];

const requirement = (toolName: string, reads: Reads): Option.Option<string> =>
  Option.orElse(styleRequirement(toolName, reads.style), () =>
    usecaseRequirement(toolName, reads.usecase),
  );

const withTranscript = Effect.fn(function* withTranscript(input: Input, reads: Reads) {
  if (Option.isNone(requirement(input.tool_name, reads))) {
    return reads;
  }
  const found = yield* readTranscriptReads(input.transcript_path);
  return mergeReads(reads, found);
});

const readsAfter = Effect.fn(function* readsAfter(input: Input) {
  const before = yield* loadReads(input.session_id);
  const now = mergeReads(before, {
    style: readsStyleNow(input.tool_name, input.tool_input),
    usecase: readsUsecaseNow(input.tool_name, input.tool_input),
  });
  const after = yield* withTranscript(input, now);
  yield* Effect.when(
    saveReads(input.session_id, after),
    Effect.succeed(readsChanged(before, after)),
  );
  return after;
});

const denied = (reason: Option.Option<string>): HookOutput =>
  Option.match(reason, { onNone: (): HookOutput => ({}), onSome: deny });

/**
 * @hime5 mstyle.hooks.require-style.require-style
 * @internal
 */
export const requireStyle = defineHook({
  entry: import.meta.url,
  command: ["hooks/generated/require-style.js"],
  on: { PreToolUse: {} },
  run: (input) =>
    Effect.gen(function* requiring() {
      if (Str.isEmpty(input.session_id)) {
        return {};
      }
      const reads = yield* readsAfter(input);
      return denied(requirement(input.tool_name, reads));
    }),
});

if (import.meta.main) {
  runHook(requireStyle, "mstyle");
}
