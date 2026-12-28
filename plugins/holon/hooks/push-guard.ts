import { defineHook, deny, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import { Array as Arr, Clock, Duration, Effect, Option, Predicate, pipe } from "effect";

import { forgetLost, heldRequests, isFailure, learn, pushes, requestsOf } from "./lib/index.ts";
import type { Call, HeldRequest } from "./lib/index.ts";

/** @hime5 holon-plugin.hooks.push-guard.trusted-for */
const TRUSTED_FOR = Duration.fromInputUnsafe("10 minutes");

/** @hime5 holon-plugin.hooks.push-guard.holon-tools */
const HOLON_TOOLS = { matcher: "mcp__.*(?:take_request|report_request|codemode_execute)$" };

type Input = Parameters<
  ReturnType<
    typeof defineHook<{
      UserPromptSubmit: Readonly<{ matcher?: string }>;
      PreToolUse: Readonly<{ tools: readonly ["Bash"] }>;
      PostToolUse: Readonly<{ matcher: string }>;
      PostToolUseFailure: Readonly<{ matcher: string }>;
    }>
  >["run"]
>[0];

const taken = ({ id, attempt }: HeldRequest): string => `request ${id} (attempt ${attempt})`;

const lostReason = (request: HeldRequest): string =>
  `holon: you no longer hold ${taken(request)}, and another member may be working on it. Do not push. Tell the person what you left unpushed.`;

const unsureReason = (request: HeldRequest): string =>
  `holon: another member may have taken over ${taken(request)} since you last reported it. Call report_request for it with state "working" and what you are about to push, then push again. If the report is refused, stop. If you cannot reach the tool, tell the person.`;

const isTrustedAt =
  (now: number) =>
  ({ confirmedAt }: HeldRequest): boolean =>
    now - confirmedAt <= Duration.toMillis(TRUSTED_FOR);

const objection = (held: readonly HeldRequest[], now: number): Option.Option<string> => {
  const mine = pipe(
    held,
    Arr.filter(({ isLost }) => !isLost),
  );
  if (Arr.isReadonlyArrayEmpty(mine)) {
    return pipe(Arr.head(held), Option.map(lostReason));
  }
  const isStale = Predicate.not(isTrustedAt(now));
  return pipe(mine, Arr.findFirst(isStale), Option.map(unsureReason));
};

const judged = Effect.fn(function* judged(sessionId: string, command: string) {
  if (!pushes(command)) {
    return {};
  }
  const held = yield* requestsOf(sessionId);
  const now = yield* Clock.currentTimeMillis;
  return Option.match(objection(held, now), { onNone: () => ({}), onSome: deny });
});

type AfterCall = Extract<Input, Readonly<{ tool_use_id: string; tool_name: string }>>;

const callOf = (input: Exclude<AfterCall, Readonly<{ hook_event_name: "PreToolUse" }>>): Call => {
  if (input.hook_event_name === "PostToolUseFailure") {
    return { input: input.tool_input, response: input.error, failed: true };
  }
  const { tool_input: given, tool_response: response } = input;
  return { input: given, response, failed: isFailure(response) };
};

const answered = Effect.fn(function* answered(input: Input) {
  const { session_id: session } = input;
  if (input.hook_event_name === "PreToolUse") {
    return yield* judged(session, input.tool_input.command);
  }
  if (input.hook_event_name === "UserPromptSubmit") {
    yield* forgetLost(session);
    return {};
  }
  yield* learn(session, callOf(input));
  return {};
});

/**
 * @hime5 holon-plugin.hooks.push-guard.push-guard
 * @internal
 */
export const pushGuard = defineHook({
  entry: import.meta.url,
  command: ["hooks/generated/push-guard.js"],
  on: {
    UserPromptSubmit: {},
    PreToolUse: { tools: ["Bash"] },
    PostToolUse: HOLON_TOOLS,
    PostToolUseFailure: HOLON_TOOLS,
  },
  run: (input) =>
    answered(input).pipe(
      Effect.tapError((failure) => Effect.logError(`holon: ${String(failure)}`)),
      Effect.orElseSucceed(() => ({})),
    ),
});

if (import.meta.main) {
  runHookWithServices(pushGuard, { serviceName: "holon", services: heldRequests });
}
