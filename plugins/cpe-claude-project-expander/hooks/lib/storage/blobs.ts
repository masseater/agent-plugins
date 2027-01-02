import { run } from "@r_masseater/node-repo/process";
import {
  Array as Arr,
  DateTime,
  Effect,
  FileSystem,
  Option,
  Path,
  Record as Rec,
  String as Str,
  pipe,
} from "effect";

import { inHome, projectFiles } from "#hooks/lib/place.ts";

import { git } from "./git.ts";
import type { Tree } from "./store.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.blobs.fetch-listed */
const FETCH_LISTED =
  'git -C "$1" -c fetch.negotiationAlgorithm=noop fetch --quiet --no-tags --no-write-fetch-head --filter=blob:none --stdin origin < "$2"';
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.blobs.join-blobs */
const JOIN_BLOBS =
  'for sha; do git -C "$DIRECTORY" cat-file blob "$sha" || exit 1; done > "$TARGET"';
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.blobs.at-once */
const AT_ONCE = 100;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.blobs.readable */
const READABLE = 0o644;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.blobs.local */
export interface Local {
  readonly sha: string;
  readonly modified: string;
}

/** @internal */
export const shasUnder = Effect.fn(function* shasUnder(
  { directory, commit }: Tree,
  folder: string,
) {
  if (Option.isNone(commit)) {
    return {};
  }
  const listed = yield* git(directory, ["ls-tree", "-r", "-z", commit.value, "--", folder]);
  return pipe(
    Str.split("\0")(listed),
    Arr.filter(Str.isNonEmpty),
    Arr.map((line) => {
      const [about, name = ""] = Str.split("\t")(line);
      const sha = pipe(Str.split(" ")(about), Arr.last);
      return [name, Option.getOrElse(sha, () => "")] as const;
    }),
    Rec.fromEntries,
  );
});

/** @internal */
export const fetchBlobs = Effect.fn(function* fetchBlobs(
  directory: string,
  shas: readonly string[],
) {
  if (Arr.isReadonlyArrayEmpty(shas)) {
    return;
  }
  const fs = yield* FileSystem.FileSystem;
  const list = yield* fs.makeTempFileScoped({ prefix: "cpe-claude-project-expander-" });
  yield* fs.writeFileString(list, `${Arr.join(Arr.dedupe(shas), "\n")}\n`);
  yield* run("sh", ["-c", FETCH_LISTED, "sh", directory, list]);
}, Effect.scoped);

/** @internal */
export const writeBlobs = Effect.fn(function* writeBlobs(
  directory: string,
  shas: readonly string[],
  file: string,
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const work = yield* inHome("writing");
  yield* fs.makeDirectory(work, { recursive: true });
  yield* fs.makeDirectory(path.dirname(file), { recursive: true });
  const part = yield* fs.makeTempFile({ directory: work });
  const env = { DIRECTORY: directory, TARGET: part };
  yield* run("sh", ["-c", JOIN_BLOBS, "sh", ...shas], { env });
  yield* fs.chmod(part, READABLE);
  yield* fs.rename(part, file);
});

const foundAt = Effect.fn(function* foundAt(root: string, name: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const info = yield* fs
    .stat(path.join(root, name))
    .pipe(Effect.tapError(Effect.logDebug), Effect.option);
  return pipe(
    info,
    Option.filter(({ type }) => type === "File"),
    Option.map(({ mtime }) => ({
      name,
      modified: Option.match(mtime, {
        onNone: () => "",
        onSome: (time) => DateTime.formatIso(DateTime.makeUnsafe(time)),
      }),
    })),
  );
});

/** @internal */
export const localFiles = Effect.fn(function* localFiles(names: readonly string[]) {
  const path = yield* Path.Path;
  const root = yield* projectFiles;
  const stats = yield* Effect.forEach(names, (name) => foundAt(root, name), { concurrency: 8 });
  const found = Arr.getSomes(stats);
  const hashes = yield* Effect.forEach(
    Arr.chunksOf(found, AT_ONCE),
    (chunk) => {
      const files = pipe(
        chunk,
        Arr.map(({ name }) => path.join(root, name)),
      );
      return run("git", ["hash-object", "--no-filters", "--", ...files]);
    },
    { concurrency: 4 },
  );
  const shas = pipe(
    hashes,
    Arr.flatMap(Str.split("\n")),
    Arr.map(Str.trim),
    Arr.filter(Str.isNonEmpty),
  );
  return pipe(
    Arr.zip(found, shas),
    Arr.map(([{ name, modified }, sha]): readonly [string, Local] => [name, { sha, modified }]),
    Rec.fromEntries,
  );
});
