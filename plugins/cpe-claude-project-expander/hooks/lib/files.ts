import { NODE_MODULES_DIRECTORY } from "@r_masseater/glossary";
import {
  Array as Arr,
  DateTime,
  Effect,
  FileSystem,
  Option,
  Path,
  Record as Rec,
  pipe,
} from "effect";

import { mentionedFiles } from "./mentions.ts";
import { FILES, OWN_FOLDER, namesIn, projectFiles } from "./place.ts";
import type { Event } from "./recording/index.ts";
import {
  UNSENT,
  addSkipped,
  isIgnored,
  localFiles,
  localOf,
  namesUnder,
  wholeName,
} from "./storage/index.ts";
import type { Draft, Manifest } from "./storage/index.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.files.largest */
const LARGEST = 104_857_600;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.files.clock-difference */
const CLOCK_DIFFERENCE = { minutes: 1 };
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.files.not-copied */
const NOT_COPIED = [OWN_FOLDER, ".git", NODE_MODULES_DIRECTORY];

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.files.found */
interface Found {
  readonly name: string;
  readonly size: number;
  readonly modified: string;
}

const nothing: readonly Found[] = [];

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.files.copying */
interface Copying {
  readonly events: readonly Event[];
  readonly ignored: readonly string[];
  readonly manifest: Manifest;
  readonly unsettled: readonly string[];
}

const modifiedAt = ({ mtime }: FileSystem.File.Info): string =>
  pipe(
    mtime,
    Option.map((time) => DateTime.formatIso(DateTime.makeUnsafe(time))),
    Option.getOrElse(() => ""),
  );

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.files.walk */
type Walk = Effect.fn.Return<readonly Found[], never, FileSystem.FileSystem | Path.Path>;

const statOf = Effect.fn(function* statOf(root: string, name: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  return yield* fs
    .stat(path.join(root, name))
    .pipe(Effect.tapError(Effect.logDebug), Effect.option);
});

const innerNames = Effect.fn(function* innerNames(root: string, name: string) {
  const path = yield* Path.Path;
  const names = yield* namesIn(path.join(root, name));
  return pipe(
    names,
    Arr.difference(NOT_COPIED),
    Arr.map((inner) => path.join(name, inner)),
  );
});

const filesUnder = Effect.fn(function* walkFiles(
  root: string,
  name: string,
  ignored: readonly string[],
): Walk {
  if (isIgnored(ignored)(name)) {
    return nothing;
  }
  const info = yield* statOf(root, name);
  if (Option.isSome(info) && info.value.type === "File") {
    return [{ name, size: Number(info.value.size), modified: modifiedAt(info.value) }];
  }
  if (Option.isNone(info) || info.value.type !== "Directory") {
    return nothing;
  }
  const names = yield* innerNames(root, name);
  const found = yield* Effect.forEach(names, (inner) => filesUnder(root, inner, ignored), {
    concurrency: 8,
  });
  return Arr.flatten(found);
});

const copyFile = Effect.fn(function* copyFile(draft: Draft, root: string, name: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const bytes = yield* fs
    .readFile(path.join(root, name))
    .pipe(Effect.tapError(Effect.logDebug), Effect.option);
  if (Option.isSome(bytes)) {
    yield* draft.set(`${FILES}/${name}`, bytes.value);
  }
});

const removeSaved = Effect.fn(function* removeSaved(draft: Draft, name: string) {
  const saved = yield* namesUnder(draft.tree, FILES);
  const files = pipe(
    saved,
    Arr.filter((file) => isIgnored([`${FILES}/${name}`])(wholeName(file))),
  );
  yield* Effect.forEach(files, (file) => draft.remove(file), { concurrency: 1, discard: true });
});

const removeMissing = Effect.fn(function* removeMissing(draft: Draft, root: string, name: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const there = yield* fs.exists(path.join(root, name));
  if (there) {
    return;
  }
  yield* removeSaved(draft, name);
});

const sinceOf = ({ at: before }: Manifest): string =>
  pipe(
    DateTime.make(before),
    Option.map((at) => at.pipe(DateTime.subtract(CLOCK_DIFFERENCE), DateTime.formatIso)),
    Option.getOrElse(() => ""),
  );

const changedFiles = Effect.fn(function* changedFiles({
  manifest,
  ignored,
  unsettled,
}: Omit<Copying, "events">) {
  const root = yield* projectFiles;
  const names = yield* namesIn(root);
  const found = yield* Effect.forEach(
    Arr.difference(names, NOT_COPIED),
    (name) => filesUnder(root, name, ignored),
    { concurrency: 4 },
  );
  const since = sinceOf(manifest);
  return pipe(
    Arr.flatten(found),
    Arr.filter(({ name }) => !Arr.contains(unsettled, name)),
    Arr.filter(({ name, modified }) => modified >= since || localOf(manifest, name) === UNSENT),
  );
});

const copyChanged = Effect.fn(function* copyChanged(draft: Draft, copying: Copying) {
  const root = yield* projectFiles;
  const changed = yield* changedFiles(copying);
  const small = pipe(
    changed,
    Arr.filter(({ size }) => size <= LARGEST),
    Arr.map(({ name }) => name),
  );
  const locals = yield* localFiles(small);
  const hashes = pipe(
    locals,
    Rec.map(({ sha }) => sha),
    Rec.filter((sha, name) => localOf(copying.manifest, name) !== sha),
  );
  yield* Effect.forEach(Rec.keys(hashes), (name) => copyFile(draft, root, name), {
    concurrency: 8,
    discard: true,
  });
  const large = pipe(
    changed,
    Arr.filter(({ size }) => size > LARGEST),
    Arr.map(({ name, size }) => [name, size] as const),
    Rec.fromEntries,
  );
  return { large, hashes };
});

const removeDeleted = Effect.fn(function* removeDeleted(draft: Draft, events: readonly Event[]) {
  const root = yield* projectFiles;
  const names = yield* mentionedFiles(events);
  yield* Effect.forEach(names, (name) => removeMissing(draft, root, name), {
    concurrency: 1,
    discard: true,
  });
});

/** @internal */
export const copyFiles = Effect.fn(function* copyFiles(draft: Draft, copying: Copying) {
  const { large, hashes } = yield* copyChanged(draft, copying);
  yield* removeDeleted(draft, copying.events);
  yield* Effect.forEach(copying.ignored, (name) => removeSaved(draft, name), {
    concurrency: 1,
    discard: true,
  });
  yield* addSkipped(draft, large, copying.ignored);
  return hashes;
});
