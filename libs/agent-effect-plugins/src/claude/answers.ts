import type { HookEvent } from "./events.ts";
import type { HookOutput } from "./outputs.ts";
import { PERMISSION_DECISION } from "./shared.ts";

export type ContextEvent = Extract<
  HookEvent,
  | "PreToolUse"
  | "PostToolUse"
  | "PostToolUseFailure"
  | "PostToolBatch"
  | "Notification"
  | "UserPromptSubmit"
  | "UserPromptExpansion"
  | "SessionStart"
  | "Setup"
  | "Stop"
  | "SubagentStart"
  | "SubagentStop"
  | "PostModelSwitch"
>;

export type ContextAnswer<Event extends ContextEvent> = Readonly<{
  hookSpecificOutput: Readonly<{ hookEventName: Event; additionalContext: string }>;
}>;

export const allow = (reason: string): HookOutput<"PreToolUse"> => ({
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: PERMISSION_DECISION.allow,
    permissionDecisionReason: reason,
  },
});

export const deny = (reason: string): HookOutput<"PreToolUse"> => ({
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: PERMISSION_DECISION.deny,
    permissionDecisionReason: reason,
  },
});

export const addContext = <Event extends ContextEvent>(
  event: Event,
  text: string,
): ContextAnswer<Event> => ({
  hookSpecificOutput: { hookEventName: event, additionalContext: text },
});
