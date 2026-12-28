import { addContext, defineHook, runHook } from "@r_masseater/agent-effect-plugins";
import {
  Array as Arr,
  Boolean as Bool,
  Effect,
  Option,
  Predicate,
  Schema,
  Stdio,
  String as Str,
  pipe,
} from "effect";

import {
  CHAT,
  NO_STORAGE,
  WAITING_FILE,
  addressOf,
  discard,
  failing,
  gatherPending,
  identity,
  inHome,
  keepPending,
  moved,
  movedTo,
  nowIso,
  putTurn,
  readHome,
  readSession,
  readStorage,
  readText,
  reread,
  sessionKind,
  unregistered,
  untoldFailure,
  writeSession,
  writeStorage,
} from "./lib/index.ts";
import type { Home, Session } from "./lib/index.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.session.plugin */
const PLUGIN = "cpe-claude-project-expander";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.session.on */
const ON = { SessionStart: {}, UserPromptSubmit: {}, Stop: {}, StopFailure: {} } as const;

type Input = Parameters<ReturnType<typeof defineHook<typeof ON>>["run"]>[0];
type InputOf<Name extends Input["hook_event_name"]> = Extract<
  Input,
  { readonly hook_event_name: Name }
>;

const decodePaths = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Array(Schema.String)));

const staleMemory = Effect.fn(function* staleMemory() {
  const file = yield* inHome(WAITING_FILE);
  const text = yield* readText(file);
  yield* discard([file]);
  return pipe(
    text,
    Option.flatMap((found) => decodePaths(found)),
    Option.filter(Arr.isReadonlyArrayNonEmpty),
    Option.map(reread),
    Option.toArray,
  );
});

const registered = Effect.fn(function* registered(home: Home, told: boolean) {
  const elsewhere = yield* movedTo(home);
  if (Option.isSome(elsewhere)) {
    return [moved(elsewhere.value)];
  }
  const stale = yield* staleMemory();
  const failure = yield* untoldFailure();
  const news = [...stale, ...pipe(failure, Option.map(failing), Option.toArray)];
  return Bool.match(told, { onTrue: () => news, onFalse: () => [identity(home), ...news] });
});

const sessionAt = (prompt: string, before: Option.Option<Session>): Option.Option<Session> =>
  pipe(
    addressOf(prompt),
    Option.map(({ project, thread }) => ({
      self: project,
      thread: Option.getOrElse(thread, () => CHAT),
      until: Option.match(before, { onNone: () => "", onSome: ({ until }) => until }),
      told: Option.exists(before, ({ told }) => told),
    })),
    Option.orElse(() => before),
  );

const toldBefore = Effect.fn(function* toldBefore(id: string, prompt: string) {
  const before = yield* readSession(id);
  const session = sessionAt(prompt, before);
  if (Option.isSome(session)) {
    yield* writeSession(id, { ...session.value, told: true });
  }
  return Option.exists(session, ({ told }) => told);
});

const keepStorage = Effect.fn(function* keepStorage() {
  const { args } = yield* Stdio.Stdio;
  const given = yield* args;
  const repository = Arr.head(given);
  if (Option.isSome(repository)) {
    yield* writeStorage(repository.value);
  }
});

const prompted = Effect.fn(function* prompted(
  coordinates: boolean,
  { session_id: id, prompt }: InputOf<"UserPromptSubmit">,
) {
  if (coordinates) {
    const at = yield* nowIso;
    yield* keepPending(id, "prompt", { _tag: "Prompt", at, text: prompt });
  }
  const told = yield* toldBefore(id, prompt);
  const home = yield* readHome();
  if (Option.isSome(home)) {
    return yield* registered(home.value, told);
  }
  const storage = yield* readStorage();
  const guide = Option.match(storage, { onNone: () => NO_STORAGE, onSome: unregistered });
  return Bool.match(coordinates && !told, { onTrue: () => [guide], onFalse: () => [] });
});

const stopped = Effect.fn(function* stopped(input: InputOf<"Stop" | "StopFailure">) {
  if (input.hook_event_name === "StopFailure") {
    const at = yield* nowIso;
    const { session_id: id, error, last_assistant_message: message = "" } = input;
    yield* keepPending(id, "stopped", { _tag: "Stopped", at, error, message });
  }
  const { files, events } = yield* gatherPending(input.session_id);
  yield* putTurn(CHAT, events);
  yield* discard(files);
});

const started = Effect.fn(function* started({ source }: InputOf<"SessionStart">) {
  const home = yield* readHome();
  return pipe(
    home,
    Option.filter(() => source === "compact" || source === "clear"),
    Option.map(identity),
    Option.toArray,
  );
});

const spoken = Effect.fn(function* spoken(coordinates: boolean, input: Input) {
  if (input.hook_event_name === "SessionStart") {
    return yield* started(input);
  }
  if (input.hook_event_name === "UserPromptSubmit") {
    yield* keepStorage();
    return yield* prompted(coordinates, input);
  }
  if (coordinates) {
    yield* stopped(input);
  }
  return [];
});

const answered = Effect.fn(function* answered(input: Input) {
  const kind = yield* sessionKind();
  if (kind === "other" || Predicate.isNotUndefined(input.agent_id)) {
    return {};
  }
  const lines = yield* spoken(kind === "coordinator", input);
  const text = Arr.join(lines, "\n");
  const { hook_event_name: event } = input;
  if (Str.isEmpty(text) || event === "Stop" || event === "StopFailure") {
    return {};
  }
  return addContext(event, text);
});

/**
 * @internal
 * @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.session.session-hook
 */
export const sessionHook = defineHook({
  entry: import.meta.url,
  command: ["hooks/generated/session.js"],
  on: ON,
  run: (input) =>
    answered(input).pipe(
      Effect.tapError((failure) => Effect.logError(`${PLUGIN} session: ${String(failure)}`)),
      Effect.orElseSucceed(() => ({})),
    ),
});

if (import.meta.main) {
  runHook(sessionHook, PLUGIN);
}
