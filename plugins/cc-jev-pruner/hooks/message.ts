import type {
  finishedCalls,
  fitHistory,
} from "./vendor/_r_masseater/agent-effect-plugins-kit/history.js";
import { Option } from "./vendor/effect.js";
import type { Effect } from "./vendor/effect.js";

type HistoryMessage = Parameters<typeof finishedCalls>[0][number];
export type Role = HistoryMessage["role"];
export type ToolResult = NonNullable<HistoryMessage["toolResults"]>[number];
export type ToolCall = ReturnType<typeof finishedCalls>[number];
export type FittedHistory = Effect.Success<ReturnType<typeof fitHistory>>;

/** @hime5 cc-jev-pruner.hooks-compaction-types.tool-use */
export interface ToolUse {
  readonly tool_use_id: string;
  readonly tool: string;
  readonly input: Readonly<Record<string, unknown>>;
  readonly text?: string;
  readonly isError?: true;
}

/** @hime5 cc-jev-pruner.hooks-compaction-types.message */
export interface Message extends Omit<HistoryMessage, "toolUses"> {
  readonly toolUses: readonly ToolUse[];
}

export const resultsOf = (message: Pick<Message, "toolResults">): readonly ToolResult[] =>
  Option.getOrElse(Option.fromUndefinedOr(message.toolResults), () => []);
