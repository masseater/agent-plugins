import { Array as Arr, Effect, FileSystem, Option, Path, String as Str, pipe } from "effect";

import type { Draft } from "./draft.ts";
import { git } from "./git.ts";
import { namesUnder } from "./store.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.patches.largest */
const LARGEST = 10_485_760;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.patches.extension */
const EXTENSION = ".git";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.patches.name-parts */
const NAME_PARTS = 2;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.patches.start */
const START = 0;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.patches.not-copied */
const NOT_COPIED = ":(exclude,glob)**/node_modules/**";

const repositoryOf = (origin: string): string =>
  pipe(
    Option.liftPredicate(origin, Str.endsWith(EXTENSION)),
    Option.map(Str.slice(START, -EXTENSION.length)),
    Option.getOrElse(() => origin),
    Str.split("/"),
    Arr.takeRight(NAME_PARTS),
    Arr.join("/"),
  );

const baseOf = Effect.fn(function* baseOf(root: string) {
  const unpushed = yield* git(root, ["rev-list", "HEAD", "--not", "--remotes"]);
  const oldest = pipe(Str.split("\n")(unpushed), Arr.filter(Str.isNonEmpty), Arr.last);
  return yield* git(root, [
    "rev-parse",
    Option.match(oldest, { onNone: () => "HEAD", onSome: (sha) => `${sha}^` }),
  ]);
});

const differenceFrom = Effect.fn(function* differenceFrom(root: string, base: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const work = yield* fs.makeTempDirectoryScoped({ prefix: "cpe-claude-project-expander-" });
  const env = { GIT_INDEX_FILE: path.join(work, "index") };
  yield* git(root, ["read-tree", "HEAD"], env);
  yield* git(root, ["add", "--all"], env);
  return yield* git(root, ["diff", "--cached", "--binary", base, "--", ".", NOT_COPIED], env);
}, Effect.scoped);

const patchOf = Effect.fn(function* patchOf(root: string) {
  const origin = yield* git(root, ["config", "remote.origin.url"]);
  const branch = yield* git(root, ["rev-parse", "--abbrev-ref", "HEAD"]);
  const base = yield* baseOf(root);
  const difference = yield* differenceFrom(root, base);
  const repository = repositoryOf(origin);
  const header = `リポジトリ: ${repository}\nブランチ: ${branch}\n元のコミット: ${base}`;
  return {
    repository,
    text: pipe(
      Option.liftPredicate(difference, Str.isNonEmpty),
      Option.filter(({ length }) => length <= LARGEST),
      Option.map((text) => `${header}\n\n${text}\n`),
    ),
  };
});

const putPatch = Effect.fn(function* putPatch(
  draft: Draft,
  file: string,
  text: Option.Option<string>,
) {
  if (Option.isSome(text)) {
    return yield* draft.set(file, text.value);
  }
  const stored = yield* namesUnder(draft.tree, file);
  return yield* Effect.forEach(stored, (name) => draft.remove(name), {
    concurrency: 1,
    discard: true,
  });
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.patches.worked */
export interface Worked {
  readonly thread: string;
  readonly directories: readonly string[];
  readonly except: string;
}

/** @internal */
export const putPatches = Effect.fn(function* putPatches(
  draft: Draft,
  { thread, directories, except }: Worked,
) {
  const roots = yield* Effect.forEach(
    directories,
    (directory) => Effect.option(git(directory, ["rev-parse", "--show-toplevel"])),
    { concurrency: 4 },
  );
  const patches = yield* Effect.forEach(
    pipe(Arr.getSomes(roots), Arr.dedupe),
    (root) => patchOf(root).pipe(Effect.tapError(Effect.logDebug), Effect.option),
    { concurrency: 2 },
  );
  yield* Effect.forEach(
    pipe(
      Arr.getSomes(patches),
      Arr.filter(({ repository }) => repository !== except),
    ),
    ({ repository, text }) => {
      const name = Str.replaceAll("/", "__")(repository);
      return putPatch(draft, `threads/${thread}/changes/${name}.patch`, text);
    },
    { concurrency: 1, discard: true },
  );
});
