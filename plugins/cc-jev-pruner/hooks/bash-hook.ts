import type { ToolCallResult } from "claude-code";

import { trimmedAnswer } from "./bash-output.js";
import { recordOf } from "./bash-record.js";
import type { BashRecord } from "./bash-record.js";
import type { BashCall, BashContext } from "./bash-steps.js";
import { initialTrace, logDiagnostics, traced } from "./bash-trace.js";
import type { Before, TraceRef } from "./bash-trace.js";
import { log, now } from "./engine.js";
import { makeRequestCount } from "./request-count.js";
import type { RequestCount } from "./request-count.js";
import { Effect, Option, Predicate, Ref, String as Str, pipe } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-bash-hook.trimmed */
export interface Trimmed {
  readonly answer: ToolCallResult;
  readonly archived: Option.Option<string>;
}

const firstDecision = (answer: ToolCallResult): string => {
  if (Predicate.isNotUndefined(answer.deny)) {
    return "denied";
  }
  if (answer.isError === true) {
    return "tool_error";
  }
  return "missing_result";
};

const answeredOf = (answer: ToolCallResult): Option.Option<BashRecord> => {
  if (Predicate.isNotUndefined(answer.deny) || answer.isError === true) {
    return Option.none();
  }
  return recordOf(answer.result);
};

const lengthOf = (text: Option.Option<string>): Option.Option<number> =>
  pipe(
    text,
    Option.map((value) => Str.length(value)),
  );

const beforeOf = (call: BashCall, started: number): Before => {
  const record = answeredOf(call.answer);
  return {
    toolUseId: call.toolUseId,
    persisted: pipe(
      record,
      Option.exists((found) => Option.isSome(found.persisted)),
    ),
    modelVisibleCharsBefore: lengthOf(Option.fromUndefinedOr(call.answer.text)),
    hookStdoutCharsBefore: lengthOf(
      pipe(
        record,
        Option.map((found) => found.stdout),
      ),
    ),
    hookStderrCharsBefore: lengthOf(
      pipe(
        record,
        Option.map((found) => found.stderr),
      ),
    ),
    started,
  };
};

const untouched = (call: BashCall): Trimmed => ({ answer: call.answer, archived: Option.none() });

/** @hime5 cc-jev-pruner.hooks-bash-hook.finishing */
interface Finishing {
  readonly context: BashContext;
  readonly before: Before;
  readonly trace: TraceRef;
  readonly tally: RequestCount;
}

const finish = Effect.fn(function* finish(finishing: Finishing) {
  if (!finishing.context.config.diagnostics) {
    return;
  }
  const ended = yield* Ref.get(finishing.trace);
  const requests = yield* Ref.get(finishing.tally);
  const finished = yield* now();
  yield* logDiagnostics({
    before: finishing.before,
    trace: ended,
    requests,
    finished,
  });
});

export const bashOutput = Effect.fn(function* bashOutput(call: BashCall, context: BashContext) {
  const started = yield* now();
  const before = beforeOf(call, started);
  const trace = yield* Ref.make(
    initialTrace(firstDecision(call.answer), before.hookStdoutCharsBefore),
  );
  const tally = yield* makeRequestCount;
  const outcome = yield* trimmedAnswer({ call, context, trace }, tally).pipe(
    Effect.map((found): Trimmed => ({ answer: found.answer, archived: found.path })),
    Effect.catchTag("Skipped", () => Effect.succeed(untouched(call))),
    Effect.tapCause(Effect.logDebug),
    Effect.catchCause(() =>
      Effect.gen(function* failed() {
        yield* traced(trace, { decision: "hook_error" });
        const { stage } = yield* Ref.get(trace);
        yield* log(`bash output trim skipped (stage=${stage})`);
        return untouched(call);
      }),
    ),
  );
  yield* finish({ context, before, trace, tally });
  return outcome;
});
