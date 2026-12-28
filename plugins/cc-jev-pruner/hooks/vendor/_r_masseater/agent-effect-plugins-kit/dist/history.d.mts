import { Effect, Schema } from "../../../effect/dist/index.js";

type Role = "user" | "assistant";

interface ToolUse {
  readonly tool_use_id: string;
  readonly tool: string;
  readonly input: Readonly<Record<string, unknown>>;
}

interface ToolResult {
  readonly tool_use_id: string;
  readonly text: string;
  readonly isError: boolean;
}

interface Message {
  readonly role: Role;
  readonly text: string;
  readonly toolUses: readonly ToolUse[];
  readonly toolResults?: readonly ToolResult[];
}

interface FinishedCall extends ToolUse {
  readonly id: string;
  readonly callIndex: number;
  readonly resultIndex: number;
  readonly resultChars: number;
  readonly isError: boolean;
  readonly pinned: boolean;
}

interface NotedCall {
  readonly id: string;
  readonly tool: string;
  readonly input: string;
  readonly result: string;
}

interface HistoryEntry {
  readonly index: number;
  readonly role: Role;
  readonly text: string;
  readonly tool_calls?: readonly NotedCall[] | readonly string[];
}

interface Limits {
  readonly maxTokens: number;
  readonly recent: number;
}
export declare const finishedCalls: (messages: readonly Message[], recent: number) => readonly FinishedCall[];

interface FittedHistory {
  readonly history: readonly HistoryEntry[];
  readonly tokens: number;
  readonly stage: string;
}
declare const HistoryTooLarge_base: Schema.Class<HistoryTooLarge, Schema.TaggedStruct<"HistoryTooLarge", {
  readonly tokens: Schema.Finite;
  readonly maxTokens: Schema.Finite;
}>, import("../../../effect/dist/Cause.js").YieldableError & {
  readonly brand: unique symbol;
}>;
declare class HistoryTooLarge extends HistoryTooLarge_base {}
export declare const fitHistory: (messages: readonly Message[], limits: Limits) => Effect.Effect<FittedHistory, HistoryTooLarge>;
export declare const estimateTokens: (text: string) => number;
export {};