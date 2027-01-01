import { markdownTable } from "@r_masseater/quinvaro";
import {
  Array as Arr,
  Effect,
  Option,
  Order,
  Path,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";

import { fetchBlobs, shasUnder, writeBlobs } from "./blobs.ts";
import { conditionOf } from "./front-page.ts";
import { minute } from "./log.ts";
import { readManifest, writeManifest } from "./manifest.ts";
import { OTHERS_FOLDER, inHome, readText, writeText, pretty } from "./place.ts";
import type { Home } from "./place.ts";
import type { Tree } from "./store.ts";
import type { Thread, Threads } from "./threads.ts";
import { CHAT } from "./wake.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.others.threads */
const THREADS = "threads";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.others.taken-file */
const TAKEN_FILE = "taken.json";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.others.index-file */
const INDEX_FILE = "README.md";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.others.taken */
const Taken = Schema.Record(Schema.String, Schema.String);
const decodeTaken = Schema.decodeUnknownOption(Schema.fromJsonString(Taken));

const latestFirst = Order.mapInput(
  Order.flip(Order.String),
  ([, { updated }]: readonly [string, Thread]) => updated,
);

const isCarried =
  (ids: readonly string[]) =>
  (name: string): boolean => {
    const [, id = "", kind = ""] = Str.split("/")(name);
    return Arr.contains(ids, id) && (kind === "log.md" || kind === "changes");
  };

const bringLogs = Effect.fn(function* bringLogs(
  tree: Tree,
  { project }: Home,
  ids: readonly string[],
) {
  const manifest = yield* readManifest(project);
  const stored = yield* shasUnder(tree, THREADS);
  const logs = pipe(
    stored,
    Rec.filter((_sha, name) => isCarried(ids)(name)),
  );
  const changed = pipe(
    Rec.toEntries(logs),
    Arr.filter(([name, sha]) => manifest.logs[name] !== sha),
  );
  yield* fetchBlobs(
    tree.directory,
    pipe(
      changed,
      Arr.map(([, sha]) => sha),
    ),
  );
  yield* Effect.forEach(
    changed,
    Effect.fnUntraced(function* bring([name, sha]) {
      const file = yield* inHome(OTHERS_FOLDER, name);
      yield* writeBlobs(tree.directory, [sha], file);
    }),
    { concurrency: 8, discard: true },
  );
  if (Arr.isReadonlyArrayNonEmpty(changed)) {
    yield* writeManifest({ ...manifest, logs });
  }
});

const indexOf = (
  threads: readonly (readonly [string, Thread])[],
  fileOf: (id: string) => string,
): string => {
  const rows = pipe(
    threads,
    Arr.map(([id, thread]) => ({
      スレッド: thread.title,
      状態: conditionOf(thread),
      ID: id,
      "最後の動き（UTC）": minute(thread.updated),
      会話: fileOf(id),
    })),
  );
  const columns = ["スレッド", "状態", "ID", "最後の動き（UTC）", "会話"] as const;
  return `# 同じ仕事をする別のプロジェクトのスレッド\n\n${markdownTable(columns)(rows)}\n`;
};

/** @internal */
export const layOutOthers = Effect.fn(function* layOutOthers(
  tree: Tree,
  home: Home,
  threads: Threads,
) {
  const path = yield* Path.Path;
  const others = pipe(
    Rec.toEntries(threads),
    Arr.filter(([id, { project }]) => id === CHAT || project !== home.self),
    Arr.sortBy(latestFirst),
  );
  yield* bringLogs(
    tree,
    home,
    pipe(
      others,
      Arr.map(([id]) => id),
    ),
  );
  const folder = yield* inHome(OTHERS_FOLDER);
  yield* writeText(
    path.join(folder, INDEX_FILE),
    indexOf(others, (id) => path.join(folder, THREADS, id, "log.md")),
  );
  const taken = pipe(
    Rec.toEntries(threads),
    Arr.filter(([, { resolved }]) => !resolved),
    Arr.flatMap(([id, { takenBy: by }]) =>
      pipe(
        Option.toArray(Option.fromUndefinedOr(by)),
        Arr.map((one) => [id, one] as const),
      ),
    ),
    Rec.fromEntries,
  );
  const file = yield* inHome(TAKEN_FILE);
  yield* writeText(file, pretty(taken));
});

/** @internal */
export const othersIndex = Effect.fn(function* othersIndex() {
  const file = yield* inHome(OTHERS_FOLDER, INDEX_FILE);
  const text = yield* readText(file);
  return pipe(text, Option.as(file));
});

/** @internal */
export const takenBy = Effect.fn(function* takenBy(thread: string) {
  const file = yield* inHome(TAKEN_FILE);
  const text = yield* readText(file);
  const taken = pipe(
    text,
    Option.flatMap((found) => decodeTaken(found)),
    Option.getOrElse((): typeof Taken.Type => ({})),
  );
  const by = Rec.get(taken, thread);
  if (Option.isNone(by)) {
    return Option.none();
  }
  const log = yield* inHome(OTHERS_FOLDER, THREADS, by.value, "log.md");
  return Option.some({ by: by.value, log });
});
