import { goalFromMessages } from "../goal.js";
import type { Message } from "../message.js";
import { jsonText } from "../request.js";
import {
  estimateTokens,
  fitHistory,
} from "../vendor/_r_masseater/agent-effect-plugins-kit/history.js";
import { Effect, Option, Schema, String as Str, pipe } from "../vendor/effect.js";

type FittedHistory = Effect.Success<ReturnType<typeof fitHistory>>;

/** @hime5 cc-jev-pruner.hooks-compaction-state.context */
const CONTEXT =
  "A coding assistant conversation is being compacted to free context. `history` is the whole conversation so far, oldest first; tool outputs are replaced by a short `result` note and long texts may be abridged. Each question asks whether one tool call, or the full output of that call, still needs to stay in the history verbatim. Whatever is not kept is deleted permanently, but the assistant can always re-run a tool or re-read a file.";

/** @hime5 cc-jev-pruner.hooks-compaction-state.fit-options */
interface FitOptions {
  readonly maxStateTokens: number;
  readonly preserveRecentMessages: number;
  readonly goal: string;
}

/** @hime5 cc-jev-pruner.hooks-compaction-state.compaction-state */
export interface CompactionState {
  readonly context: string;
  readonly goal: string;
  readonly history: FittedHistory["history"];
}

/** @hime5 cc-jev-pruner.hooks-compaction-state.fitted-state */
interface FittedState {
  readonly state: CompactionState;
  readonly tokens: number;
  readonly stage: string;
}

const taggedError = Schema.TaggedError;

class StateTooLarge extends taggedError<StateTooLarge, { readonly brand: unique symbol }>()(
  "StateTooLarge",
  { reason: Schema.String },
) {}

export const fitState = (
  messages: readonly Message[],
  options: FitOptions,
): Effect.Effect<FittedState, StateTooLarge> => {
  const goal = pipe(
    Option.liftPredicate(options.goal, Str.isNonEmpty),
    Option.getOrElse(() => goalFromMessages(messages)),
  );
  const frame = { context: CONTEXT, goal };
  const frameTokens = estimateTokens(jsonText({ ...frame, history: [] }));
  return fitHistory(messages, {
    maxTokens: options.maxStateTokens - frameTokens,
    recent: options.preserveRecentMessages,
  }).pipe(
    Effect.map(({ history, tokens, stage }) => ({
      state: { ...frame, history },
      tokens: frameTokens + tokens,
      stage,
    })),
    Effect.mapError(({ tokens }) =>
      StateTooLarge.make({
        reason: `history too large for Jev (~${String(frameTokens + tokens)} tokens after truncation, limit ${String(options.maxStateTokens)})`,
      }),
    ),
  );
};
