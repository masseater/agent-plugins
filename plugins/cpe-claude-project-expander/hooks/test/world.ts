import { run } from "@r_masseater/node-repo/process";
import { toJson } from "@r_masseater/quinvaro";
import { Array as Arr, ConfigProvider, Effect, FileSystem, Option, Path, pipe } from "effect";

import type { Home } from "#hooks/lib/index.ts";
import { publishHook } from "#hooks/publish.ts";
import { sessionHook } from "#hooks/session.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.test.world.repository */
const REPOSITORY = "owner/store";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.test.world.own */
const OWN = ".cpe-claude-project-expander";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.test.world.commit-file */
const COMMIT_FILE = `git clone --quiet \${5:+--branch "$5"} "$1" "$2" && cd "$2" && printf %s "$4" > "$3" && git add . &&
  git -c user.name=owner -c user.email=owner@example.com commit --quiet -m "$3" && git push --quiet`;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.test.world.settings */
type Settings = Readonly<Record<string, string>>;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.test.world.place */
export interface Place {
  readonly project: string;
  readonly files: string;
  readonly settings: Settings;
}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.test.world.session */
export const session = {
  cwd: "/",
  permission_mode: "default",
  session_id: "session",
  transcript_path: "",
} as const;

export const inside =
  ({ settings }: Place) =>
  <Value, Failure, Requirements>(
    effect: Effect.Effect<Value, Failure, Requirements>,
  ): Effect.Effect<Value, Failure, Requirements> =>
    Effect.provideService(
      effect,
      ConfigProvider.ConfigProvider,
      ConfigProvider.fromEnvRecord(settings),
    );

export const withSettings = (place: Place, more: Settings): Place => ({
  ...place,
  settings: { ...place.settings, ...more },
});

/** @internal */
export const write = Effect.fn(function* write({ files }: Place, name: string, text: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const file = path.join(files, name);
  yield* fs.makeDirectory(path.dirname(file), { recursive: true });
  yield* fs.writeFileString(file, text);
});

/** @internal */
export const read = Effect.fn(function* read({ files }: Place, name: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  return yield* fs.readFileString(path.join(files, name)).pipe(
    Effect.asSome,
    Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed(Option.none<string>())),
  );
});

/** @internal */
export const removeFile = Effect.fn(function* removeFile({ files }: Place, name: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  yield* fs.remove(path.join(files, name));
});

/** @internal */
export const storeAt = (place: Place): ReturnType<typeof write> =>
  write(place, `${OWN}/storage`, REPOSITORY);

/** @internal */
export const register = Effect.fn(function* register(place: Place) {
  const { project } = place;
  yield* storeAt(place);
  yield* write(place, `${OWN}/home.json`, toJson({ project, self: project }));
});

/** @internal */
export const failure = Effect.fn(function* failure(place: Place) {
  const text = yield* read(place, `${OWN}/failures.json`);
  return Option.getOrElse(text, () => "");
});

/** @internal */
export const homeOf = (project: string, { project: self }: Place): Home => ({
  project,
  self,
  repository: REPOSITORY,
});

const prepare = Effect.fn(function* prepare(remote: string) {
  const fs = yield* FileSystem.FileSystem;
  yield* fs.makeDirectory(remote, { recursive: true });
  yield* run("git", ["init", "--quiet", "--bare", "--initial-branch=main", remote]);
  yield* run("git", ["-C", remote, "config", "uploadpack.allowFilter", "true"]);
  yield* run("git", ["-C", remote, "config", "uploadpack.allowAnySHA1InWant", "true"]);
});

/** @internal */
export const makeWorld = Effect.fn(function* makeWorld() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fs.makeTempDirectoryScoped({ prefix: "cpe-claude-project-expander-test-" });
  const remotes = path.join(root, "remote");
  const remote = path.join(remotes, `${REPOSITORY}.git`);
  yield* prepare(remote);
  const placeOf = (project: string, container = "one"): Place => {
    const files = path.join(root, project);
    const settings = {
      HOME: path.join(root, `home-${project}-${container}`),
      CLAUDE_CODE_PROJECTS_SESSION: "1",
      CLAUDE_PROJECT_EXPANDER_FILES: files,
      CLAUDE_PROJECT_EXPANDER_GIT: `file://${remotes}`,
    };
    return { project, files, settings };
  };
  const stored = Effect.fn(function* stored(branch: string, file: string) {
    return yield* run("git", ["-C", remote, "show", `${branch}:${file}`]).pipe(Effect.option);
  });
  const put = (file: string, text: string, branch = ""): ReturnType<typeof run> => {
    const clone = path.join(root, `clone-${file}`);
    return run("sh", ["-c", COMMIT_FILE, "sh", remote, clone, file, text, branch]);
  };
  return { placeOf, stored, put };
});

const linesOf = (lines: readonly unknown[]): string =>
  pipe(
    lines,
    Arr.map((line) => toJson(line)),
    Arr.join("\n"),
  );

/** @internal */
export const stop = Effect.fn(function* stop(
  place: Place,
  lines: readonly unknown[],
  agent: readonly unknown[] = [],
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const folder = yield* fs.makeTempDirectoryScoped();
  const work = path.join(folder, "session.jsonl");
  const agents = path.join(folder, "session", "subagents");
  yield* fs.makeDirectory(agents, { recursive: true });
  yield* fs.writeFileString(work, linesOf(lines));
  yield* fs.writeFileString(path.join(agents, "agent-1.jsonl"), linesOf(agent));
  yield* publishHook
    .run({ ...session, hook_event_name: "Stop", transcript_path: work, stop_hook_active: false })
    .pipe(inside(place));
}, Effect.scoped);

/** @internal */
export const ask = Effect.fn(function* ask(place: Place, prompt: string) {
  const output = yield* sessionHook
    .run({ ...session, hook_event_name: "UserPromptSubmit", prompt })
    .pipe(inside(place));
  return toJson([output]);
});
