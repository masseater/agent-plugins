import { applyDecisions, messageChars } from "./compaction-apply.js";
import { batchCalls, decideCall, questionsFor, resolveOptions } from "./compaction-options.js";
import type {
  CallAnswer,
  CallDecision,
  CallReason,
  CompactOptions,
  ResolvedCompactOptions,
} from "./compaction-options.js";
import { fitState } from "./compaction-state.js";
import type { CompactionState } from "./compaction-state.js";
import { now } from "./engine.js";
import { noulOf } from "./jev.js";
import type { Answers, Ask, JevFailed, Questions } from "./jev.js";
import type { Message, ToolCall } from "./message.js";
import { finishedCalls } from "./vendor/_r_masseater/agent-effect-plugins-kit/history.js";
import {
  Array as Arr,
  Effect,
  Number as Num,
  Option,
  Record as Rec,
  pipe,
} from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-compaction.no-tokens */
const NO_TOKENS = 0;
/** @hime5 cc-jev-pruner.hooks-compaction.certain-score */
const CERTAIN_SCORE = 1;
const KEEP_ALL: CallAnswer = { keepCall: CERTAIN_SCORE, keepResult: CERTAIN_SCORE };

/** @hime5 cc-jev-pruner.hooks-compaction.compact-stats */
export interface CompactStats {
  readonly messagesBefore: number;
  readonly messagesAfter: number;
  readonly charsBefore: number;
  readonly charsAfter: number;
  readonly calls: number;
  readonly kept: number;
  readonly resultsDropped: number;
  readonly callsDropped: number;
  readonly pinned: number;
  readonly stateTokens: number;
  readonly stateStage: string;
  readonly requests: number;
  readonly ms: number;
}

/** @hime5 cc-jev-pruner.hooks-compaction.compact-result */
export interface CompactResult {
  readonly messages: readonly Message[];
  readonly decisions: readonly CallDecision[];
  readonly stats: CompactStats;
}

const mergedQuestions = (batch: readonly ToolCall[]): Questions =>
  Rec.fromEntries(
    pipe(
      batch,
      Arr.flatMap((call) => Rec.toEntries(questionsFor(call))),
    ),
  );

const answerFor = (
  answers: Answers,
  call: ToolCall,
): Effect.Effect<readonly [string, CallAnswer], JevFailed> =>
  Effect.map(
    Effect.all(
      {
        keepCall: noulOf(answers, `call_${call.id}`),
        keepResult: noulOf(answers, `result_${call.id}`),
      },
      { concurrency: "unbounded" },
    ),
    (answer) => [call.id, answer] as const,
  );

const askBatch = Effect.fn(function* askBatch(
  ask: Ask,
  state: CompactionState,
  batch: readonly ToolCall[],
) {
  const answers = yield* ask(state, mergedQuestions(batch));
  const pending = pipe(
    batch,
    Arr.map((call) => answerFor(answers, call)),
  );
  return yield* Effect.all(pending, { concurrency: "unbounded" });
});

const countOf = (decisions: readonly CallDecision[], reason: CallReason): number =>
  pipe(
    decisions,
    Arr.filter((decision) => decision.reason === reason),
  ).length;

const totalChars = (messages: readonly Message[]): number =>
  Num.sumAll(
    pipe(
      messages,
      Arr.map((value) => messageChars(value)),
    ),
  );

/** @hime5 cc-jev-pruner.hooks-compaction.scored */
interface Scored {
  readonly answers: ReadonlyMap<string, CallAnswer>;
  readonly tokens: number;
  readonly stage: string;
  readonly requests: number;
}

/** @hime5 cc-jev-pruner.hooks-compaction.scoring */
interface Scoring {
  readonly messages: readonly Message[];
  readonly calls: readonly ToolCall[];
  readonly resolved: ResolvedCompactOptions;
}

const NOT_SCORED: Scored = {
  answers: new Map(),
  tokens: NO_TOKENS,
  stage: "",
  requests: NO_TOKENS,
};

const scoreCalls = Effect.fn(function* scoreCalls(ask: Ask, scoring: Scoring) {
  const { messages, calls, resolved } = scoring;
  const candidates = pipe(
    calls,
    Arr.filter((call) => !call.pinned),
  );
  if (Arr.isReadonlyArrayEmpty(candidates)) {
    return NOT_SCORED;
  }
  const fitted = yield* fitState(messages, resolved);
  const batches = yield* batchCalls(candidates, fitted.tokens, resolved.maxRequestTokens);
  const pending = pipe(
    batches,
    Arr.map((batch) => askBatch(ask, fitted.state, batch)),
  );
  const answered = yield* Effect.all(pending, { concurrency: "unbounded" });
  return {
    answers: new Map(Arr.flatten(answered)),
    tokens: fitted.tokens,
    stage: fitted.stage,
    requests: batches.length,
  };
});

/** @hime5 cc-jev-pruner.hooks-compaction.outcome */
interface Outcome {
  readonly messages: readonly Message[];
  readonly kept: readonly Message[];
  readonly decisions: readonly CallDecision[];
}

const statsOf = (outcome: Outcome, scored: Scored): Omit<CompactStats, "ms"> => ({
  messagesBefore: outcome.messages.length,
  messagesAfter: outcome.kept.length,
  charsBefore: totalChars(outcome.messages),
  charsAfter: totalChars(outcome.kept),
  calls: outcome.decisions.length,
  kept: countOf(outcome.decisions, "kept"),
  resultsDropped: countOf(outcome.decisions, "result_dropped"),
  callsDropped: countOf(outcome.decisions, "call_dropped"),
  pinned: countOf(outcome.decisions, "pinned"),
  stateTokens: scored.tokens,
  stateStage: scored.stage,
  requests: scored.requests,
});

const answerOf = (scored: Scored, call: ToolCall): CallAnswer =>
  Option.getOrElse(Option.fromUndefinedOr(scored.answers.get(call.id)), () => KEEP_ALL);

export const compact = Effect.fn(function* compact(
  messages: readonly Message[],
  ask: Ask,
  options: CompactOptions,
) {
  const started = yield* now();
  const resolved = resolveOptions(options);
  const calls = finishedCalls(messages, resolved.preserveRecentMessages);
  const scored = yield* scoreCalls(ask, { messages, calls, resolved });
  const decisions = pipe(
    calls,
    Arr.map((call) => decideCall(call, answerOf(scored, call), resolved.keepThreshold)),
  );
  const kept = applyDecisions(messages, {
    decisions,
    calls,
    headChars: resolved.truncateHeadChars,
  });
  const finished = yield* now();
  return {
    messages: kept,
    decisions,
    stats: { ...statsOf({ messages, kept, decisions }, scored), ms: finished - started },
  } satisfies CompactResult;
});
