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

import { pretty } from "#hooks/lib/place.ts";
import { CHAT, addressOf, inputText, isTool, jsonLineIn } from "#hooks/lib/recording/index.ts";
import type { Event, ToolEvent } from "#hooks/lib/recording/index.ts";
import type { Draft } from "#hooks/lib/storage/index.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.threads.file */
const FILE = "threads.json";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.threads.chat-title */
const CHAT_TITLE = "コーディネーターとの会話";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.threads.rename */
const RENAME = "mcp__hearthbot__rename_thread";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.threads.resolve */
const RESOLVE = "mcp__hearthbot__set_thread_resolved";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.threads.threads-tool */
const THREADS_TOOL = "mcp__hearthbot__list_threads";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.threads.thread-schema */
const ThreadSchema = Schema.Struct({
  title: Schema.String,
  resolved: Schema.Boolean,
  updated: Schema.String,
  logged: Schema.Boolean,
  whole: Schema.optionalKey(Schema.Boolean),
  project: Schema.optionalKey(Schema.String),
  takenBy: Schema.optionalKey(Schema.String),
});
export type Thread = typeof ThreadSchema.Type;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.threads.threads */
export type Threads = Readonly<Record<string, Thread>>;

const decodeThreads = Schema.decodeEffect(
  Schema.fromJsonString(Schema.Record(Schema.String, ThreadSchema)),
);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.threads.listed-schema */
const ListedSchema = Schema.Struct({
  thread_id: Schema.String,
  title: Schema.String,
  last_activity_at: Schema.String,
  resolved: Schema.optionalKey(Schema.Boolean),
});
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.threads.list-schema */
const ListSchema = Schema.Struct({ sessions: Schema.Array(ListedSchema) });
const decodeList = Schema.decodeUnknownOption(Schema.fromJsonString(ListSchema));

const later = Order.max(Order.String);

/** @internal */
export const readThreads = Effect.fn(function* readThreads(draft: Draft) {
  const text = yield* draft.read(FILE);
  const none: Threads = {};
  if (Option.isNone(text)) {
    return none;
  }
  return yield* decodeThreads(text.value).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => none),
  );
});

/** @internal */
export const writeThreads = Effect.fn(function* writeThreads(draft: Draft, threads: Threads) {
  yield* draft.set(FILE, pretty(threads));
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.threads.project-id */
const PROJECT_ID = "01JesTUctbJfGUiUdfwsg2pk".length;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.threads.prefix */
const PREFIX = "cmsg_";

const projectOf = (thread: string, unknown: string): string => {
  const start = PREFIX.length;
  const id = pipe(thread, Str.slice(start, start + PROJECT_ID));
  return Bool.match(Str.startsWith(PREFIX)(thread) && id.length === PROJECT_ID, {
    onTrue: () => `chan_${id}`,
    onFalse: () => unknown,
  });
};

/** @internal */
export const ownThreads = Effect.fn(function* ownThreads(draft: Draft, project: string) {
  const threads = yield* readThreads(draft);
  yield* writeThreads(
    draft,
    pipe(
      threads,
      Rec.map((thread, id) => ({ project: projectOf(id, project), ...thread })),
    ),
  );
});

const titleOf = (thread: string, title: string): string =>
  Bool.match(thread === CHAT, { onTrue: () => CHAT_TITLE, onFalse: () => title });

const threadIn = (threads: Threads, thread: string): Thread =>
  pipe(
    Rec.get(threads, thread),
    Option.getOrElse(() => ({
      title: titleOf(thread, thread),
      resolved: false,
      updated: "",
      logged: false,
    })),
  );

const titleIn = (event: Event): Option.Option<string> => {
  if (Predicate.isTagged(event, "Prompt")) {
    return Option.flatMap(addressOf(event.text), ({ title }) => title);
  }
  return pipe(
    Option.liftPredicate(event, isTool),
    Option.filter(({ name }) => name === RENAME),
    Option.flatMap((tool) => inputText(tool, "title")),
  );
};

const resolvedIn = (event: Event): Option.Option<boolean> => {
  if (Predicate.isTagged(event, "Prompt")) {
    return Option.some(false);
  }
  return pipe(
    Option.liftPredicate(event, isTool),
    Option.filter(({ name }) => name === RESOLVE),
    Option.flatMap(({ input }) => Option.liftPredicate(input["resolved"], Predicate.isBoolean)),
  );
};

const lastOf = <Value>(
  events: readonly Event[],
  find: (event: Event) => Option.Option<Value>,
): Option.Option<Value> => pipe(events, Arr.map(find), Arr.getSomes, Arr.last);

/** @internal */
export const applyThread = Effect.fn(function* applyThread(
  draft: Draft,
  { thread, project }: Readonly<{ thread: string; project: string }>,
  events: readonly Event[],
) {
  const threads = yield* readThreads(draft);
  const before = threadIn(threads, thread);
  const updated = lastOf(events, ({ at }) => Option.some(at));
  const after: Thread = {
    ...before,
    title: titleOf(
      thread,
      Option.getOrElse(lastOf(events, titleIn), () => before.title),
    ),
    resolved: Option.getOrElse(lastOf(events, resolvedIn), () => before.resolved),
    updated: later(
      Option.getOrElse(updated, () => ""),
      before.updated,
    ),
    logged: true,
    project,
  };
  yield* writeThreads(draft, { ...threads, [thread]: after });
});

/** @internal */
export const markHistory = Effect.fn(function* markHistory(
  draft: Draft,
  thread: string,
  reached: boolean,
) {
  const threads = yield* readThreads(draft);
  const before = threadIn(threads, thread);
  const whole = reached || before.whole === true;
  yield* writeThreads(draft, { ...threads, [thread]: { ...before, whole } });
});

/** @internal */
export const applyThreadList = Effect.fn(function* applyThreadList(
  draft: Draft,
  project: string,
  event: ToolEvent,
) {
  const sessions = pipe(
    Option.liftPredicate(event, ({ name }) => name === THREADS_TOOL),
    Option.map(jsonLineIn),
    Option.flatMap(Arr.findFirst((line) => decodeList(line))),
    Option.map((list) => list.sessions),
  );
  if (Option.isNone(sessions)) {
    return;
  }
  const threads = yield* readThreads(draft);
  const listed = pipe(
    sessions.value,
    Arr.map(({ thread_id: id, title, last_activity_at: active, resolved = false }) => {
      const before = threadIn(threads, id);
      const updated = later(before.updated, active);
      return [id, { ...before, title, resolved, updated, project }] as const;
    }),
  );
  yield* writeThreads(draft, { ...threads, ...Rec.fromEntries(listed) });
});

/** @internal */
export const takeThread = Effect.fn(function* takeThread(
  draft: Draft,
  { thread, by }: Readonly<{ thread: string; by: string }>,
) {
  const threads = yield* readThreads(draft);
  const taken = { ...threadIn(threads, thread), takenBy: by };
  yield* writeThreads(draft, { ...threads, [thread]: taken });
});
