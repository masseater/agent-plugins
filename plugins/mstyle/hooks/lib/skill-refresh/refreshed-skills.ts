import { Effect, Option, Predicate, String as Str } from "effect";

import { quietly } from "#/hooks/lib/hook-input.ts";
import { recordInjected } from "#/hooks/lib/injected.ts";

import { CONTEXT_LIMIT, afterSteps, contextOf, planSteps, staleSkills } from "./current-skill.ts";
import type { Step } from "./current-skill.ts";
import type { InvokedState } from "./invoked-skills.ts";
import { withInvokedSkills } from "./invoked-store.ts";

/** @hime5 mstyle.hooks.lib.refreshed-skills.refreshed-call */
export type RefreshedCall = Readonly<{
  session_id: string;
  transcript_path: string;
  agent_id?: string | undefined;
}>;

const plan = Effect.fn(function* plan(state: InvokedState) {
  const stale = yield* staleSkills(state);
  const steps = planSteps(state, stale, CONTEXT_LIMIT);
  return [steps, afterSteps(state, steps)] as const;
});

const sourceOf = (step: Step): string => {
  if (step.kind === "inject") {
    return `refresh:${step.reason}`;
  }
  return `ask:${step.reason}`;
};

const recorded = Effect.fn(function* recorded(session: string, steps: readonly Step[]) {
  yield* Effect.forEach(
    steps,
    (step) =>
      recordInjected(session, {
        name: step.skill.name,
        sha: step.skill.sha,
        source: sourceOf(step),
      }),
    { concurrency: 1, discard: true },
  );
});

/** @internal */
export const refreshedSkills = Effect.fn(function* refreshedSkills(input: RefreshedCall) {
  if (Str.isEmpty(input.session_id) || Predicate.isNotUndefined(input.agent_id)) {
    return Option.none<string>();
  }
  const steps = yield* withInvokedSkills(input.session_id, input.transcript_path, plan);
  if (Option.isNone(steps)) {
    return Option.none<string>();
  }
  yield* quietly(recorded(input.session_id, steps.value));
  return contextOf(steps.value);
});
