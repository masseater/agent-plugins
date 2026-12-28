import {
  Array as Arr,
  Config,
  DateTime,
  Effect,
  FileSystem,
  Option,
  Order,
  Path,
  Schema,
  String as Str,
  pipe,
} from "effect";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.place.project-files */
const PROJECT_FILES = "/mnt/project-files";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.place.own-folder */
export const OWN_FOLDER = ".cpe-claude-project-expander";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.place.waiting-file */
export const WAITING_FILE = "waiting-memory.json";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.place.failures-file */
export const FAILURES_FILE = "failures.json";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.place.storage-file */
const STORAGE_FILE = "storage";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.place.restore-folder */
export const RESTORE_FOLDER = "restore";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.place.replaced-folder */
export const REPLACED_FOLDER = "replaced";

/**
 * @internal
 * @hime5 cpe-claude-project-expander.place.project-files
 */
export const projectFiles = Config.String("CLAUDE_PROJECT_EXPANDER_FILES").pipe(
  Config.withDefault(PROJECT_FILES),
);

/** @internal */
export const inHome = Effect.fn(function* inHome(...parts: readonly string[]) {
  const path = yield* Path.Path;
  const root = yield* projectFiles;
  return path.join(root, OWN_FOLDER, ...parts);
});

/** @internal */
export const writeText = Effect.fn(function* writeText(file: string, text: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  yield* fs.makeDirectory(path.dirname(file), { recursive: true });
  yield* fs.writeFileString(file, text);
});

/** @internal */
export const readText = Effect.fn(function* readText(file: string) {
  const fs = yield* FileSystem.FileSystem;
  return yield* fs.readFileString(file).pipe(Effect.option);
});

/** @internal */
export const namesIn = Effect.fn(function* namesIn(directory: string) {
  const fs = yield* FileSystem.FileSystem;
  return yield* fs.readDirectory(directory).pipe(
    Effect.map(Arr.sortBy(Order.String)),
    Effect.orElseSucceed((): readonly string[] => []),
  );
});

/**
 * @internal
 * @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.place.now-iso
 */
export const nowIso = DateTime.now.pipe(Effect.map(DateTime.formatIso));

/** @internal */
export const readStorage = Effect.fn(function* readStorage() {
  const file = yield* inHome(STORAGE_FILE);
  const text = yield* readText(file);
  return pipe(text, Option.map(Str.trim), Option.filter(Str.isNonEmpty));
});

/** @internal */
export const writeStorage = Effect.fn(function* writeStorage(repository: string) {
  const before = yield* readStorage();
  if (Option.contains(before, repository)) {
    return;
  }
  const file = yield* inHome(STORAGE_FILE);
  yield* writeText(file, `${repository}\n`);
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.place.home-schema */
const HomeSchema = Schema.Struct({
  project: Schema.String,
  self: Schema.String,
  since: Schema.optionalKey(Schema.String),
  movedTo: Schema.optionalKey(Schema.String),
});
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.place.home */
export type Home = typeof HomeSchema.Type & Readonly<{ repository: string }>;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.place.home-json */
const HomeJson = Schema.fromJsonString(HomeSchema);
const decodeHome = Schema.decodeUnknownOption(HomeJson);
const encodeHome = Schema.encodeEffect(HomeJson);

/** @internal */
export const readHome = Effect.fn(function* readHome() {
  const file = yield* inHome("home.json");
  const text = yield* readText(file);
  const repository = yield* readStorage();
  return pipe(
    text,
    Option.flatMap((found) => decodeHome(found)),
    Option.zipWith(repository, (home, name): Home => ({ ...home, repository: name })),
  );
});

/** @internal */
export const writeHome = Effect.fn(function* writeHome(home: Home) {
  const file = yield* inHome("home.json");
  const text = yield* encodeHome(home);
  yield* writeText(file, `${text}\n`);
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.place.session-schema */
const SessionSchema = Schema.Struct({
  self: Schema.String,
  thread: Schema.String,
  until: Schema.String,
  told: Schema.Boolean,
});
export type Session = typeof SessionSchema.Type;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.place.session-json */
const SessionJson = Schema.fromJsonString(SessionSchema);
const decodeSession = Schema.decodeUnknownOption(SessionJson);
const encodeSession = Schema.encodeEffect(SessionJson);

/** @internal */
export const readSession = Effect.fn(function* readSession(id: string) {
  const file = yield* inHome("sessions", `${id}.json`);
  const text = yield* readText(file);
  return pipe(
    text,
    Option.flatMap((found) => decodeSession(found)),
  );
});

/** @internal */
export const writeSession = Effect.fn(function* writeSession(id: string, session: Session) {
  const file = yield* inHome("sessions", `${id}.json`);
  const text = yield* encodeSession(session);
  yield* writeText(file, `${text}\n`);
});
