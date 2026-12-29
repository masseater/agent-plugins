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

import type { Draft } from "./draft.ts";
import type { Event } from "./event.ts";
import { mentionedFiles } from "./mentions.ts";
import { OWN_FOLDER, namesIn, projectFiles } from "./place.ts";
import { addSkipped, isIgnored } from "./skipped.ts";
import { namesUnder } from "./store.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.files.files */
const FILES = "files";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.files.mebibyte */
const MEBIBYTE = 1_048_576;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.files.most-mebibytes */
const MOST_MEBIBYTES = 10;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.files.largest */
const LARGEST = MOST_MEBIBYTES * MEBIBYTE;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.files.clock-difference */
const CLOCK_DIFFERENCE = { minutes: 1 };
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.files.not-copied */
const NOT_COPIED = [OWN_FOLDER, ".git", "node_modules"];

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
  readonly first: boolean;
}

const modifiedAt = ({ mtime }: FileSystem.File.Info): string =>
  pipe(
    mtime,
    Option.map((time) => DateTime.formatIso(DateTime.makeUnsafe(time))),
    Option.getOrElse(() => ""),
  );

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.files.walk */
type Walk = Effect.Effect<readonly Found[], never, FileSystem.FileSystem | Path.Path>;

const statOf = Effect.fn(function* statOf(root: string, name: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  return yield* Effect.option(fs.stat(path.join(root, name)));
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

const filesUnder = (root: string, name: string, ignored: readonly string[]): Walk =>
  Effect.gen(function* walk() {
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
  const bytes = yield* Effect.option(fs.readFile(path.join(root, name)));
  if (Option.isSome(bytes)) {
    yield* draft.set(`${FILES}/${name}`, bytes.value);
  }
});

const removeSaved = Effect.fn(function* removeSaved(draft: Draft, name: string) {
  const files = yield* namesUnder(draft.tree, `${FILES}/${name}`);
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

const copyAll = Effect.fn(function* copyAll(
  draft: Draft,
  names: readonly string[],
  { since, ignored }: Readonly<{ since: string; ignored: readonly string[] }>,
) {
  const root = yield* projectFiles;
  const found = yield* Effect.forEach(names, (name) => filesUnder(root, name, ignored), {
    concurrency: 4,
  });
  const known = yield* namesUnder(draft.tree, FILES);
  const changed = pipe(
    Arr.flatten(found),
    Arr.filter(
      ({ name, modified }) => modified >= since || !Arr.contains(known, `${FILES}/${name}`),
    ),
    Arr.dedupeWith((left, right) => left.name === right.name),
  );
  const small = pipe(
    changed,
    Arr.filter(({ size }) => size <= LARGEST),
  );
  yield* Effect.forEach(small, ({ name }) => copyFile(draft, root, name), {
    concurrency: 8,
    discard: true,
  });
  return pipe(
    changed,
    Arr.filter(({ size }) => size > LARGEST),
    Arr.map(({ name, size }) => [name, size] as const),
    Rec.fromEntries,
  );
});

const copyEverything = Effect.fn(function* copyEverything(
  draft: Draft,
  ignored: readonly string[],
) {
  const root = yield* projectFiles;
  const names = yield* namesIn(root);
  return yield* copyAll(draft, Arr.difference(names, NOT_COPIED), { since: "", ignored });
});

const copyMentioned = Effect.fn(function* copyMentioned(
  draft: Draft,
  { events, ignored }: Copying,
) {
  const root = yield* projectFiles;
  const names = yield* mentionedFiles(events);
  const since = pipe(
    Arr.head(events),
    Option.flatMap(({ at }) => DateTime.make(at)),
    Option.map((start) => start.pipe(DateTime.subtract(CLOCK_DIFFERENCE), DateTime.formatIso)),
    Option.getOrElse(() => ""),
  );
  const large = yield* copyAll(draft, names, { since, ignored });
  yield* Effect.forEach(names, (name) => removeMissing(draft, root, name), {
    concurrency: 1,
    discard: true,
  });
  return large;
});

const copyChanged = Effect.fn(function* copyChanged(draft: Draft, copying: Copying) {
  if (copying.first) {
    return yield* copyEverything(draft, copying.ignored);
  }
  return yield* copyMentioned(draft, copying);
});

/** @internal */
export const copyFiles = Effect.fn(function* copyFiles(draft: Draft, copying: Copying) {
  const large = yield* copyChanged(draft, copying);
  yield* Effect.forEach(copying.ignored, (name) => removeSaved(draft, name), {
    concurrency: 1,
    discard: true,
  });
  return yield* addSkipped(draft, large, copying.ignored);
});
