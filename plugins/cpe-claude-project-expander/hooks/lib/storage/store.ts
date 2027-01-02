import { run } from "@r_masseater/node-repo/process";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  Predicate,
  String as Str,
  pipe,
} from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

import { git } from "./git.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.store.missing-branch */
const MISSING_BRANCH = "couldn't find remote ref";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.store.regular */
const REGULAR = "100644";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.store.removed */
const REMOVED = `0 ${Str.repeat("a94a8fe5ccb19ba61c4c0873d391e987982fbbd3".length)("0")}`;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.store.index-from-file */
const INDEX_FROM_FILE = 'git -C "$1" update-index -z --index-info < "$2"';

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.store.bytes */
export type Bytes = string | Uint8Array;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.store.files */
export type Files = ReadonlyMap<string, Option.Option<Bytes>>;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.store.tree */
export interface Tree {
  readonly directory: string;
  readonly commit: Option.Option<string>;
}

export const branchOf = (project: string): string => `project/${project}`;

/** @internal */
export const fetchTree = Effect.fn(function* fetchTree(directory: string, branch: string) {
  const ref = `refs/heads/${branch}`;
  const fetched = ["fetch", "--quiet", "--depth=1", "--filter=blob:none", "--no-tags"];
  const commit = yield* git(directory, [...fetched, "origin", `+${ref}:${ref}`]).pipe(
    Effect.andThen(git(directory, ["rev-parse", ref])),
    Effect.asSome,
    Effect.catchIf(
      ({ message }) => Str.includes(MISSING_BRANCH)(message),
      () => Effect.succeedNone,
    ),
  );
  return { directory, commit } satisfies Tree;
});

/** @internal */
export const namesUnder = Effect.fn(function* namesUnder(tree: Tree, folder: string) {
  if (Option.isNone(tree.commit)) {
    return [];
  }
  const listed = yield* git(tree.directory, [
    "-c",
    "core.quotepath=off",
    "ls-tree",
    "-r",
    "--name-only",
    tree.commit.value,
    "--",
    folder,
  ]);
  return pipe(Str.split("\n")(listed), Arr.filter(Str.isNonEmpty));
});

/** @internal */
export const readFile = Effect.fn(function* readFile(tree: Tree, file: string) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const names = yield* namesUnder(tree, file);
  if (Option.isNone(tree.commit) || !Arr.contains(names, file)) {
    return Option.none<string>();
  }
  const blob = `${tree.commit.value}:${file}`;
  yield* git(tree.directory, ["cat-file", "-e", blob]);
  const args = ["-C", tree.directory, "cat-file", "blob", blob];
  const text = yield* spawner.string(
    ChildProcess.make("git", args, { extendEnv: true, stdin: "ignore", stderr: "ignore" }),
  );
  return Option.some(text);
});

const writeBytes = Effect.fn(function* writeBytes(file: string, bytes: Bytes) {
  const fs = yield* FileSystem.FileSystem;
  if (Predicate.isString(bytes)) {
    return yield* fs.writeFileString(file, bytes);
  }
  return yield* fs.writeFile(file, bytes);
});

const entryOf = Effect.fn(function* entryOf(
  directory: string,
  file: string,
  [name, content]: readonly [string, Option.Option<Bytes>],
) {
  if (Option.isNone(content)) {
    return `${REMOVED}\t${name}`;
  }
  yield* writeBytes(file, content.value);
  const hash = yield* git(directory, ["hash-object", "-w", "--no-filters", "--", file]);
  return `${REGULAR} ${hash}\t${name}`;
});

const writeTree = Effect.fn(function* writeTree(directory: string, base: string, files: Files) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const work = yield* fs.makeTempDirectoryScoped({ prefix: "cpe-claude-project-expander-" });
  const env = { GIT_INDEX_FILE: path.join(work, "index") };
  const list = path.join(work, "entries");
  yield* git(directory, ["read-tree", base], env);
  const entries = yield* Effect.forEach(
    Arr.fromIterable(files),
    (entry, order) => entryOf(directory, path.join(work, String(order)), entry),
    { concurrency: 8 },
  );
  yield* fs.writeFileString(list, `${Arr.join(entries, "\0")}\0`);
  yield* run("sh", ["-c", INDEX_FROM_FILE, "sh", directory, list], { env });
  return yield* git(directory, ["write-tree", "--missing-ok"], env);
}, Effect.scoped);

/** @internal */
export const commitFiles = Effect.fn(function* commitFiles(
  { directory, commit }: Tree,
  files: Files,
  message: string,
) {
  const base = Option.getOrElse(commit, () => "--empty");
  const tree = yield* writeTree(directory, base, files);
  const parents = pipe(
    Option.toArray(commit),
    Arr.flatMap((sha) => ["-p", sha]),
  );
  return yield* git(directory, ["commit-tree", tree, ...parents, "-m", message]);
});
