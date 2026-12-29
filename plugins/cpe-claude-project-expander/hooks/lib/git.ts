import { run } from "@r_masseater/node-repo/process";
import {
  Array as Arr,
  Config,
  Effect,
  FileSystem,
  Path,
  Predicate,
  Schedule,
  Schema,
  String as Str,
  pipe,
} from "effect";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.git.name */
const NAME = "cpe-claude-project-expander";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.git.email */
const EMAIL = "noreply@anthropic.com";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.git.rejected */
const REJECTED = ["[rejected]", "[remote rejected]", "fetch first", "non-fast-forward"];

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.git.asks-for-login */
const ASKS_FOR_LOGIN = "could not read Username";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.git.preparations */
const PREPARATIONS = [
  ["init", "--quiet", "--bare"],
  ["config", "remote.origin.promisor", "true"],
  ["config", "remote.origin.partialclonefilter", "blob:none"],
];

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.git.identity */
const IDENTITY = {
  GIT_TERMINAL_PROMPT: "0",
  GIT_AUTHOR_NAME: NAME,
  GIT_AUTHOR_EMAIL: EMAIL,
  GIT_COMMITTER_NAME: NAME,
  GIT_COMMITTER_EMAIL: EMAIL,
};

export type CommandFailed = Extract<
  Effect.Error<ReturnType<typeof run>>,
  { readonly _tag: "CommandFailed" }
>;

const taggedError = Schema.TaggedError;

export class PushRejected extends taggedError<PushRejected, { readonly brand: unique symbol }>()(
  "PushRejected",
  { branch: Schema.String },
) {}

/** @internal */
export const git = Effect.fn(function* git(
  directory: string,
  args: readonly string[],
  env: Readonly<Record<string, string>> = {},
) {
  const output = yield* run("git", ["-C", directory, ...args], { env: { ...IDENTITY, ...env } });
  return Str.trim(output);
});

/** @internal */
export const lacksAccess = (reason: string): boolean => Str.includes(ASKS_FOR_LOGIN)(reason);

const isRejected = ({ message }: CommandFailed): boolean =>
  pipe(
    REJECTED,
    Arr.some((word) => Str.includes(word)(message)),
  );

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.git.attempts */
const ATTEMPTS = 5;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.git.retry-rejected */
export const retryRejected = {
  while: Predicate.isTagged("PushRejected"),
  times: ATTEMPTS,
  schedule: Schedule.jittered(Schedule.exponential("200 millis")),
} as const;

/** @internal */
export const push = Effect.fn(function* push(directory: string, sha: string, branch: string) {
  yield* git(directory, ["push", "--quiet", "origin", `${sha}:refs/heads/${branch}`]).pipe(
    Effect.catchIf(isRejected, () => Effect.fail(PushRejected.make({ branch }))),
  );
});

const placesOf = Effect.fn(function* placesOf(repository: string) {
  const path = yield* Path.Path;
  const home = yield* Config.String("HOME").pipe(Config.withDefault("/tmp"));
  const base = yield* Config.String("CLAUDE_PROJECT_EXPANDER_GIT").pipe(
    Config.withDefault("https://github.com"),
  );
  const folder = `${Str.replaceAll("/", "__")(repository)}.git`;
  return {
    url: `${base}/${repository}`,
    directory: path.join(home, ".cache", NAME, folder),
  };
});

/** @internal */
export const openRepository = Effect.fn(function* openRepository(repository: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const { url, directory } = yield* placesOf(repository);
  const ready = yield* fs.exists(path.join(directory, "config"));
  if (!ready) {
    yield* fs.makeDirectory(directory, { recursive: true });
    yield* Effect.forEach(PREPARATIONS, (args) => git(directory, args), {
      concurrency: 1,
      discard: true,
    });
  }
  yield* git(directory, ["config", "remote.origin.url", url]);
  return directory;
});
