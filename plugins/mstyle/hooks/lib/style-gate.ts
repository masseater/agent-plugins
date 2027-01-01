import { Effect, Option, String as Str } from "effect";

import { loadReads, mergeReads, readsChanged, saveReads } from "./reads.ts";
import type { Reads } from "./reads.ts";
import { readsStyleNow, styleRequirement } from "./require-style.ts";
import { readsUsecase, usecaseFilesIn, usecaseRequirement } from "./require-usecase.ts";
import { readTranscriptReads } from "./transcript-reads.ts";

/** @hime5 mstyle.hooks.lib.style-gate.gated-call */
export type GatedCall = Readonly<{
  session_id: string;
  transcript_path: string;
  tool_name: string;
  tool_input: unknown;
}>;

const requirement = (toolName: string, reads: Reads): Option.Option<string> =>
  Option.orElse(styleRequirement(toolName, reads.style), () =>
    usecaseRequirement(toolName, reads.usecase),
  );

const withTranscript = Effect.fn(function* withTranscript(input: GatedCall, reads: Reads) {
  if (Option.isNone(requirement(input.tool_name, reads))) {
    return reads;
  }
  const found = yield* readTranscriptReads(input.transcript_path);
  return mergeReads(reads, found);
});

const readsAfter = Effect.fn(function* readsAfter(input: GatedCall) {
  const before = yield* loadReads(input.session_id);
  const usecase = yield* readsUsecase(usecaseFilesIn(input.tool_name, input.tool_input));
  const now = mergeReads(before, {
    style: readsStyleNow(input.tool_name, input.tool_input),
    usecase,
  });
  const after = yield* withTranscript(input, now);
  yield* Effect.when(
    saveReads(input.session_id, after),
    Effect.succeed(readsChanged(before, after)),
  );
  return after;
});

/** @internal */
export const unreadReason = Effect.fn(function* unreadReason(input: GatedCall) {
  if (Str.isEmpty(input.session_id)) {
    return Option.none<string>();
  }
  const reads = yield* readsAfter(input);
  return requirement(input.tool_name, reads);
});
