import {
  Array as Arr,
  Boolean as Bool,
  Effect,
  Option,
  Order,
  Predicate,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";

import { CHAT, jsonLineIn, jsonLines } from "#hooks/lib/recording/index.ts";
import type { ToolEvent } from "#hooks/lib/recording/index.ts";
import { namesUnder } from "#hooks/lib/storage/index.ts";
import type { Draft } from "#hooks/lib/storage/index.ts";

import { markHistory, readThreads } from "./threads.ts";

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
  has_more: Schema.optionalKey(Schema.Boolean),
});
const decodeHistory = Schema.decodeUnknownOption(Schema.fromJsonString(HistorySchema));

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.histories.file-name */
const FILE_NAME = ["history.jsonl"];

const fileOf = (thread: string): string => Arr.join(["threads", thread, ...FILE_NAME], "/");

const savedMessages = Effect.fn(function* savedMessages(draft: Draft, thread: string) {
  const text = yield* draft.read(fileOf(thread));
  return pipe(
    Option.getOrElse(text, () => ""),
    Str.split("\n"),
    Arr.map((line) => decodeMessage(line)),
    Arr.getSomes,
  );
});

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
  const { thread_id: named = own, messages, has_more: more = true } = history.value;
  const thread = Bool.match(event.name === READ_CHAT, {
    onTrue: () => CHAT,
    onFalse: () => named,
  });
  const before = yield* savedMessages(draft, thread);
  const all = pipe(
    [...messages, ...before],
    Arr.dedupeWith((left, right) => left.id === right.id),
    Arr.sortBy(byTime),
  );
  yield* draft.set(fileOf(thread), jsonLines(all));
  yield* markHistory(draft, thread, !more);
});

const threadOf = (name: string): Option.Option<string> =>
  pipe(
    Str.split("/")(name),
    Arr.dropRight(FILE_NAME.length),
    Arr.last,
    Option.filter((thread) => fileOf(thread) === name),
  );

const markOld = Effect.fn(function* markOld(draft: Draft, thread: string) {
  const messages = yield* savedMessages(draft, thread);
  const ids = pipe(
    messages,
    Arr.map(({ id }) => id),
  );
  yield* markHistory(draft, thread, Arr.contains(ids, thread));
});

/** @internal */
export const markOldHistories = Effect.fn(function* markOldHistories(draft: Draft) {
  const names = yield* namesUnder(draft.tree, "threads");
  const threads = yield* readThreads(draft);
  const isMarked = (thread: string): boolean =>
    pipe(
      Rec.get(threads, thread),
      Option.exists(({ whole }) => Predicate.isNotUndefined(whole)),
    );
  const unmarked = pipe(
    names,
    Arr.map(threadOf),
    Arr.getSomes,
    Arr.filter(Predicate.not(isMarked)),
  );
  yield* Effect.forEach(unmarked, (thread) => markOld(draft, thread), {
    concurrency: 1,
    discard: true,
  });
});
