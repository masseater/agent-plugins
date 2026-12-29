import { localStore } from "@r_masseater/node-repo/local-state";
import {
  Array as Arr,
  Config,
  Effect,
  FileSystem,
  Option,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { KeyValueStore } from "effect/persistence";

import { Listening } from "./listening.ts";
import type { HostListening } from "./listening.ts";
import { placeIn } from "./project-place.ts";
import { filled } from "./settings.ts";

/**
 * @hime5 artifact-share.hooks.lib.session-names.sessions
 * @internal
 */
export const sessions = localStore({ owner: "artifact-share", name: "sessions" });

/** @hime5 artifact-share.hooks.lib.session-names.project-home */
const PROJECT_HOME = "/mnt/project-files/.claude-project-expander/home.json";

/** @hime5 artifact-share.hooks.lib.session-names.start-thread */
const START_THREAD = "mcp__hearthbot__start_thread";

/** @hime5 artifact-share.hooks.lib.session-names.remembered */
const Remembered = Schema.Struct({
  project: Schema.optionalKey(Schema.String),
  thread: Schema.optionalKey(Schema.String),
  introduced: Schema.optionalKey(Schema.Boolean),
  listening: Schema.optionalKey(Listening),
});

/** @hime5 artifact-share.hooks.lib.session-names.names */
type Names = Readonly<{ consumerId: string; notify: Option.Option<string> }>;

/** @hime5 artifact-share.hooks.lib.session-names.home */
const Home = Schema.fromJsonString(Schema.Struct({ project: Schema.NonEmptyString }));

/** @hime5 agent-plugins.plugins.artifact-share.hooks.lib.session-names.store-of */
const storeOf = KeyValueStore.KeyValueStore.pipe(
  Effect.map((store) => KeyValueStore.toSchemaStore(store, Remembered)),
);

const recall = Effect.fn(function* recall(sessionId: string) {
  const store = yield* storeOf;
  const found = yield* store.get(sessionId);
  return pipe(
    found,
    Option.getOrElse((): typeof Remembered.Type => ({})),
  );
});

/** @internal */
export const rememberPlace = Effect.fn(function* rememberPlace(sessionId: string, prompt: string) {
  const known = yield* recall(sessionId);
  const store = yield* storeOf;
  yield* store.set(sessionId, { ...placeIn(prompt), ...known });
});

const homeProject = Effect.fn(function* homeProject() {
  const fs = yield* FileSystem.FileSystem;
  const file = yield* Config.String("ARTIFACT_SHARE_PROJECT_HOME").pipe(
    Config.withDefault(PROJECT_HOME),
  );
  const { project } = yield* fs
    .readFileString(file)
    .pipe(Effect.flatMap(Schema.decodeUnknownEffect(Home)));
  return project;
});

const projectOf = Effect.fn(function* projectOf({ project }: typeof Remembered.Type) {
  const chosen = yield* filled("ARTIFACT_SHARE_PROJECT");
  const here = Option.fromUndefinedOr(project);
  if (Option.isSome(chosen) || Option.isNone(here)) {
    return chosen;
  }
  return yield* homeProject().pipe(
    Effect.orElseSucceed(() => here.value),
    Effect.asSome,
  );
});

/** @hime5 agent-plugins.plugins.artifact-share.hooks.lib.session-names.is-coordinator */
const isCoordinator = filled("CLAUDE_CODE_TERMINAL_MCP_TOOLS").pipe(
  Effect.map(Option.exists((tools) => pipe(tools, Str.split(","), Arr.contains(START_THREAD)))),
);

const memberOf = Effect.fn(function* memberOf(
  sessionId: string,
  { thread }: typeof Remembered.Type,
) {
  const coordinates = yield* isCoordinator;
  if (coordinates) {
    return "chat";
  }
  return pipe(
    Option.fromUndefinedOr(thread),
    Option.match({ onNone: () => `session:${sessionId}`, onSome: (id) => `thread:${id}` }),
  );
});

const namesOf = Effect.fn(function* namesOf(sessionId: string) {
  const known = yield* recall(sessionId);
  const project = yield* projectOf(known);
  const member = yield* memberOf(sessionId, known);
  return Option.match(project, {
    onNone: (): Names => ({ consumerId: member, notify: Option.none() }),
    onSome: (id): Names => ({
      consumerId: `project:${id}/${member}`,
      notify: Option.some(`project:${id}`),
    }),
  });
});

const introduction = ({ consumerId, notify }: Names): string => {
  const also = pipe(
    notify,
    Option.match({ onNone: () => "", onSome: (name) => ` and notify "${name}"` }),
  );
  return `artifact-share: call artifact_listen once with consumerId "${consumerId}"${also}, with slugs of the artifacts you already published here, and return its whole result. Comments, answers and approvals then come back to this session. Pass the same names to the other artifact_* tools.`;
};

const introduced = Effect.fn(function* introduced(
  sessionId: string,
  isDue: (known: typeof Remembered.Type) => boolean,
) {
  const known = yield* recall(sessionId);
  if (!isDue(known)) {
    return Option.none<string>();
  }
  const store = yield* storeOf;
  yield* store.set(sessionId, { ...known, introduced: true });
  const names = yield* namesOf(sessionId);
  return Option.some(introduction(names));
});

/** @internal */
export const introduce = (sessionId: string): ReturnType<typeof introduced> =>
  introduced(sessionId, (known) => known.introduced !== true);

/** @internal */
export const introduceAgain = (sessionId: string): ReturnType<typeof introduced> =>
  introduced(sessionId, (known) => known.introduced === true);

/** @internal */
export const listeningOf = Effect.fn(function* listeningOf(sessionId: string) {
  const { listening } = yield* recall(sessionId);
  return Option.fromUndefinedOr(listening);
});

/** @internal */
export const rememberListening = Effect.fn(function* rememberListening(
  sessionId: string,
  listening: HostListening,
) {
  const known = yield* recall(sessionId);
  const store = yield* storeOf;
  yield* store.set(sessionId, { ...known, introduced: true, listening });
});

/** @internal */
export const stopListening = Effect.fn(function* stopListening(sessionId: string) {
  const { introduced: _introduced, listening: _listening, ...known } = yield* recall(sessionId);
  const store = yield* storeOf;
  yield* store.set(sessionId, known);
});
