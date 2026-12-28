/** @hime5 agent-effect-plugins-kit.history-message.role */
type Role = "user" | "assistant";

/** @hime5 agent-effect-plugins-kit.history-message.tool-use */
interface ToolUse {
  readonly tool_use_id: string;
  readonly tool: string;
  readonly input: Readonly<Record<string, unknown>>;
}

/** @hime5 agent-effect-plugins-kit.history-message.tool-result */
interface ToolResult {
  readonly tool_use_id: string;
  readonly text: string;
  readonly isError: boolean;
}

/** @hime5 agent-effect-plugins-kit.history-message.message */
export interface Message {
  readonly role: Role;
  readonly text: string;
  readonly toolUses: readonly ToolUse[];
  readonly toolResults?: readonly ToolResult[];
}

/** @hime5 agent-effect-plugins-kit.history-message.finished-call */
export interface FinishedCall extends ToolUse {
  readonly id: string;
  readonly callIndex: number;
  readonly resultIndex: number;
  readonly resultChars: number;
  readonly isError: boolean;
  readonly pinned: boolean;
}

/** @hime5 agent-effect-plugins-kit.history-message.noted-call */
export interface NotedCall {
  readonly id: string;
  readonly tool: string;
  readonly input: string;
  readonly result: string;
}

/** @hime5 agent-effect-plugins-kit.history-message.history-entry */
export interface HistoryEntry {
  readonly index: number;
  readonly role: Role;
  readonly text: string;
  readonly tool_calls?: readonly NotedCall[] | readonly string[];
}

/** @hime5 agent-effect-plugins-kit.history-message.limits */
export interface Limits {
  readonly maxTokens: number;
  readonly recent: number;
}
