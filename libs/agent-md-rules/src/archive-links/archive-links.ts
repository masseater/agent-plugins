import { Array as Arr, Effect, FileSystem, Option, Order, Path, Record as Rec, pipe } from "effect";
import type { HttpClient } from "effect/http";

import {
  SNAPSHOT_LIST,
  decodeSnapshots,
  encodeSnapshots,
  pageOf,
  skillDocumentsIn,
  snapshotUrlOf,
} from "#/skill/index.ts";
import type { ArchivedLink, Snapshots } from "#/skill/index.ts";

import { archivedLinksIn, pagesIn, withOriginals } from "./rewrite.ts";

/** @hime5 agent-md-rules.archive-links.one-at-a-time */
const ONE_AT_A_TIME = 1;

/** @hime5 agent-md-rules.archive-links.read-concurrency */
const READ_CONCURRENCY = 16;

/** @hime5 agent-md-rules.archive-links.utf-8 */
const UTF_8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

/**
 * @hime5 agent-md-rules.archive-links.archived
 * @internal
 */
export interface Archived {
  readonly url: string;
  readonly timestamp: Option.Option<string>;
}

/**
 * @hime5 agent-md-rules.archive-links.snapshot-of
 * @internal
 */
export type SnapshotOf = (
  url: string,
) => Effect.Effect<Option.Option<string>, never, HttpClient.HttpClient>;

const readText = Effect.fn(function* readText(file: string) {
  const fs = yield* FileSystem.FileSystem;
  const bytes = yield* fs.readFile(file).pipe(
    Effect.asSome,
    Effect.catchReason("PlatformError", "NotFound", () => Effect.succeedNone),
  );
  return pipe(
    bytes,
    Option.flatMap(Option.liftThrowable((read: Uint8Array) => UTF_8.decode(read))),
  );
});

const rewrite = Effect.fn(function* rewrite(file: string) {
  const fs = yield* FileSystem.FileSystem;
  const text = yield* readText(file);
  const changed = pipe(
    text,
    Option.map(withOriginals),
    Option.filter((next) => !Option.contains(text, next)),
  );
  yield* Option.match(changed, {
    onNone: () => Effect.void,
    onSome: (next) => fs.writeFileString(file, next),
  });
});

const readSnapshots = Effect.fn(function* readSnapshots(file: string) {
  const text = yield* readText(file);
  return yield* Option.match(text, {
    onNone: () => Effect.succeed<Snapshots>({}),
    onSome: (list) => decodeSnapshots(list),
  });
});

const writeSnapshots = Effect.fn(function* writeSnapshots(file: string, snapshots: Snapshots) {
  const fs = yield* FileSystem.FileSystem;
  const isListed = yield* fs.exists(file);
  if (Rec.isEmptyReadonlyRecord(snapshots) && !isListed) {
    return;
  }
  const text = yield* encodeSnapshots(snapshots);
  yield* fs.writeFileString(file, `${text}\n`);
});

const copiesOf = (links: readonly ArchivedLink[]): Snapshots =>
  pipe(
    links,
    Arr.sortWith(({ timestamp }) => timestamp, Order.String),
    Rec.fromIterableWith((link) => [pageOf(link.original), snapshotUrlOf(link)]),
  );

const savedLinkOf = ({ url, timestamp }: Archived): Option.Option<ArchivedLink> =>
  pipe(
    timestamp,
    Option.map((time) => ({ original: url, timestamp: time })),
  );

const listed = (snapshots: Snapshots, pages: readonly string[]): Snapshots =>
  pipe(
    Rec.toEntries(snapshots),
    Arr.filter(([page]) => Arr.contains(pages, page)),
    Arr.sortWith(([page]) => page, Order.String),
    Rec.fromEntries,
  );

const readRepository = Effect.fn(function* readRepository(root: string) {
  const path = yield* Path.Path;
  const list = path.join(root, SNAPSHOT_LIST);
  const documents = yield* skillDocumentsIn(root);
  const files = pipe(
    documents,
    Arr.map((file) => path.join(root, file)),
  );
  const read = yield* Effect.forEach(files, readText, { concurrency: READ_CONCURRENCY });
  const texts = Arr.getSomes(read);
  const pages = pipe(texts, Arr.flatMap(pagesIn), Arr.dedupe);
  const kept = yield* readSnapshots(list);
  const copies = pipe(texts, Arr.flatMap(archivedLinksIn), copiesOf);
  return { list, files, pages, known: listed({ ...kept, ...copies }, pages) };
});

/** @internal */
export const archiveRepository = Effect.fn(function* archiveRepository(
  snapshotOf: SnapshotOf,
  root: string,
) {
  const { list, files, pages, known } = yield* readRepository(root);
  yield* writeSnapshots(list, known);
  yield* Effect.forEach(files, rewrite, { concurrency: ONE_AT_A_TIME, discard: true });
  const unlisted = pipe(
    pages,
    Arr.filter((page) => !Rec.has(known, page)),
  );
  const found = yield* Effect.forEach(
    unlisted,
    (url) => Effect.map(snapshotOf(url), (timestamp): Archived => ({ url, timestamp })),
    { concurrency: ONE_AT_A_TIME },
  );
  const saved = pipe(found, Arr.map(savedLinkOf), Arr.getSomes, copiesOf);
  yield* writeSnapshots(list, listed({ ...known, ...saved }, pages));
  return found;
});

/** @internal */
export const archivedLine = (archived: Archived): string =>
  Option.match(savedLinkOf(archived), {
    onNone: () => `${archived.url}: no snapshot`,
    onSome: (link) => `${archived.url} -> ${snapshotUrlOf(link)}`,
  });
