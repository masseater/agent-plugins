import { run } from "@r_masseater/node-repo/process";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  Record as Rec,
  String as Str,
  pipe,
} from "effect";

import { claimProject } from "./claim.ts";
import type { Continuation } from "./claim.ts";
import { git, openRepository } from "./git.ts";
import { wholeFiles } from "./parts.ts";
import {
  FILES,
  REPLACED_FOLDER,
  RESTORE_FOLDER,
  inHome,
  nowIso,
  projectFiles,
  writeHome,
} from "./place.ts";
import { branchOf } from "./store.ts";
import type { Thread } from "./threads.ts";
import { CHAT } from "./wake.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.restore.turns */
const TURNS = "turns";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.restore.git-folder */
const GIT_FOLDER = ".git";

const checkedOut = Effect.fn(function* checkedOut(directory: string, project: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const work = yield* fs.makeTempDirectoryScoped({ prefix: "cpe-claude-project-expander-" });
  const url = yield* git(directory, ["config", "remote.origin.url"]);
  const copy = path.join(work, "copy");
  const depth = ["--quiet", "--depth=1", "--single-branch"];
  yield* run("git", ["clone", ...depth, "--branch", branchOf(project), url, copy]);
  yield* fs.remove(path.join(copy, GIT_FOLDER), { recursive: true });
  return copy;
});

const filesIn = Effect.fn(function* filesIn(folder: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const names = yield* Effect.orElseSucceed(
    fs.readDirectory(folder, { recursive: true }),
    (): readonly string[] => [],
  );
  return yield* Effect.filter(
    names,
    (name) => Effect.map(fs.stat(path.join(folder, name)), ({ type }) => type === "File"),
    { concurrency: 8 },
  );
});

const joined = Effect.fn(function* joined(files: readonly string[]) {
  const fs = yield* FileSystem.FileSystem;
  const parts = yield* Effect.forEach(files, (file) => fs.readFile(file), { concurrency: 4 });
  return Buffer.concat(parts);
});

const putFile = Effect.fn(function* putFile(from: readonly string[], to: string, spare: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const bytes = yield* joined(from);
  const before = yield* Effect.option(fs.readFile(to));
  if (Option.isSome(before) && !bytes.equals(before.value)) {
    yield* fs.makeDirectory(path.dirname(spare), { recursive: true });
    yield* fs.writeFile(spare, before.value);
  }
  yield* fs.makeDirectory(path.dirname(to), { recursive: true });
  yield* fs.writeFile(to, bytes);
});

const restoreFiles = Effect.fn(function* restoreFiles(copy: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* projectFiles;
  const spare = yield* inHome(REPLACED_FOLDER);
  const from = path.join(copy, FILES);
  const names = yield* filesIn(from);
  const files = Rec.toEntries(wholeFiles(names));
  yield* Effect.forEach(
    files,
    ([name, parts]) =>
      putFile(
        pipe(
          parts,
          Arr.map((part) => path.join(from, part)),
        ),
        path.join(root, name),
        path.join(spare, name),
      ),
    { concurrency: 8, discard: true },
  );
  yield* fs.remove(from, { recursive: true, force: true });
  return files.length;
});

const layOut = Effect.fn(function* layOut(copy: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const target = yield* inHome(RESTORE_FOLDER);
  const all = yield* filesIn(copy);
  const names = pipe(
    all,
    Arr.filter((name) => !Arr.contains(Str.split(path.sep)(name), TURNS)),
  );
  yield* fs.remove(target, { recursive: true, force: true });
  yield* Effect.forEach(
    names,
    (name) => putFile([path.join(copy, name)], path.join(target, name), path.join(target, name)),
    { concurrency: 8, discard: true },
  );
  return { target, names };
});

const unfinishedIn = (
  threads: Readonly<Record<string, Thread>>,
  names: readonly string[],
): readonly Readonly<{ title: string; files: readonly string[] }>[] =>
  pipe(
    Rec.toEntries(threads),
    Arr.filter(([id, { resolved }]) => !resolved && id !== CHAT),
    Arr.map(([id, { title }]) => ({
      title,
      files: pipe(names, Arr.filter(Str.startsWith(`threads/${id}/`))),
    })),
  );

/** @internal */
export const continueProject = Effect.fn(function* continueProject(continuation: Continuation) {
  const directory = yield* openRepository(continuation.repository);
  const { threads, ...claimed } = yield* claimProject(directory, continuation);
  const copy = yield* checkedOut(directory, continuation.project);
  const files = yield* restoreFiles(copy);
  const { target, names } = yield* layOut(copy);
  const since = yield* nowIso;
  yield* writeHome({ ...continuation, since });
  const memory = pipe(names, Arr.filter(Str.startsWith("memory/")));
  return { ...claimed, files, folder: target, memory, unfinished: unfinishedIn(threads, names) };
}, Effect.scoped);
