import {
  Array as Arr,
  Boolean as Bool,
  Effect,
  Option,
  Order,
  Schema,
  String as Str,
  pipe,
} from "effect";

import type { Draft } from "./draft.ts";
import { jsonLines, resultText } from "./event.ts";
import type { ToolEvent } from "./event.ts";
import { CHAT } from "./wake.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.histories.read-chat */
const READ_CHAT = "mcp__hearthbot__read_project_chat";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.histories.read-thread */
const READ_THREAD = "mcp__hearthbot__read_thread";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.histories.message-schema */
const MessageSchema = Schema.Struct({
  id: Schema.String,
  created_at: Schema.String,
  author: Schema.String,
  author_name: Schema.optionalKey(Schema.String),
  body: Schema.String,
});
type Message = typeof MessageSchema.Type;

const decodeMessage = Schema.decodeUnknownOption(Schema.fromJsonString(MessageSchema));
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.histories.history-schema */
const HistorySchema = Schema.Struct({
  thread_id: Schema.optionalKey(Schema.String),
  messages: Schema.Array(MessageSchema),
});
const decodeHistory = Schema.decodeUnknownOption(Schema.fromJsonString(HistorySchema));

export const jsonLineIn = (event: ToolEvent): readonly string[] =>
  pipe(
    Str.split("\n")(resultText(event.result)),
    Arr.map(Str.trim),
    Arr.filter(Str.startsWith("{")),
  );

const byTime = Order.mapInput(Order.String, (message: Message) => message.created_at);

/** @internal */
export const applyHistory = Effect.fn(function* applyHistory(
  draft: Draft,
  own: string,
  event: ToolEvent,
) {
  const history = pipe(
    Option.liftPredicate(event, ({ name }) => name === READ_CHAT || name === READ_THREAD),
    Option.map(jsonLineIn),
    Option.flatMap(Arr.findFirst((line) => decodeHistory(line))),
  );
  if (Option.isNone(history)) {
    return;
  }
  const { thread_id: named = own, messages } = history.value;
  const thread = Bool.match(event.name === READ_CHAT, {
    onTrue: () => CHAT,
    onFalse: () => named,
  });
  const file = `threads/${thread}/history.jsonl`;
  const text = yield* draft.read(file);
  const before = pipe(
    Option.getOrElse(text, () => ""),
    Str.split("\n"),
    Arr.map((line) => decodeMessage(line)),
    Arr.getSomes,
  );
  const all = pipe(
    [...messages, ...before],
    Arr.dedupeWith((left, right) => left.id === right.id),
    Arr.sortBy(byTime),
  );
  yield* draft.set(file, jsonLines(all));
});
