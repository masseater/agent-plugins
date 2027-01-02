import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { layer } from "@effect/vitest";
import { Array as Arr, Effect, FileSystem, Layer, Option, Path, Record as Rec } from "effect";
import { FetchHttpClient } from "effect/http";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import { expect } from "vite-plus/test";

import { archiveRepository } from "./archive-links.ts";

/** @hime5 agent-md-rules.test.archive-links.linked-skill */
const LINKED_SKILL = "skills/first/SKILL.md";

/** @hime5 agent-md-rules.test.archive-links.other-skill */
const OTHER_SKILL = "skills/second/SKILL.md";

/** @hime5 agent-md-rules.test.archive-links.page */
const PAGE = "https://example.com/article";

/** @hime5 agent-md-rules.test.archive-links.account-page */
const ACCOUNT_PAGE = "https://claude.ai/artifact/0123456789abcdef";

/** @hime5 agent-md-rules.test.archive-links.shared-page */
const SHARED_PAGE = "https://claude.ai/share/0123456789abcdef";

/** @hime5 agent-md-rules.test.archive-links.timestamp */
const TIMESTAMP = "20260101000000";

/** @hime5 agent-md-rules.test.archive-links.copy */
const COPY = `https://web.archive.org/web/${TIMESTAMP}/${PAGE}`;

/** @hime5 agent-md-rules.test.archive-links.linked */
const LINKED = `[page](${PAGE})\n`;

/** @hime5 agent-md-rules.test.archive-links.archived */
const ARCHIVED = `[page](${COPY})\n`;

/** @hime5 agent-md-rules.test.archive-links.archive-list */
const ARCHIVE_LIST = "archived-links.json";

/** @hime5 agent-md-rules.test.archive-links.list-of-page */
const LIST_OF_PAGE = `{\n  "${PAGE}": "${COPY}"\n}\n`;

const git = Effect.fn(function* git(root: string, ...words: readonly string[]) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  yield* spawner.exitCode(ChildProcess.make("git", words, { cwd: root }));
});

const repositoryOf = Effect.fn(function* repositoryOf(files: Readonly<Record<string, string>>) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fs.makeTempDirectoryScoped();
  for (const [name, text] of Rec.toEntries(files)) {
    const file = path.join(root, name);
    yield* fs.makeDirectory(path.dirname(file), { recursive: true });
    yield* fs.writeFileString(file, text);
  }
  yield* git(root, "init", "-q");
  yield* git(root, "add", ".");
  return {
    fs,
    root,
    first: path.join(root, LINKED_SKILL),
    second: path.join(root, OTHER_SKILL),
    list: path.join(root, ARCHIVE_LIST),
  };
});

const savedAfter = (
  change: ReturnType<FileSystem.FileSystem["writeFileString"]>,
): Effect.Effect<Option.Option<string>> =>
  change.pipe(Effect.orDie, Effect.as(Option.some(TIMESTAMP)));

const listsSavedPages = Effect.fn(function* listsSavedPages() {
  const { fs, root, first, list } = yield* repositoryOf({ [LINKED_SKILL]: LINKED });
  yield* archiveRepository(() => Effect.succeedSome(TIMESTAMP), root);
  const text = yield* fs.readFileString(first);
  const written = yield* fs.readFileString(list);

  expect({ text, written }).toStrictEqual({ text: LINKED, written: LIST_OF_PAGE });
}, Effect.scoped);

const movesCopies = Effect.fn(function* movesCopies() {
  const { fs, root, first, list } = yield* repositoryOf({
    [LINKED_SKILL]: `[page](${COPY}#part)\n`,
    [ARCHIVE_LIST]: `{ "https://example.com/unlinked": "${COPY}" }`,
  });
  const asked = yield* archiveRepository(() => Effect.succeedNone, root);
  const text = yield* fs.readFileString(first);
  const written = yield* fs.readFileString(list);

  expect({ asked, text, written }).toStrictEqual({
    asked: [],
    text: `[page](${PAGE}#part)\n`,
    written: LIST_OF_PAGE,
  });
}, Effect.scoped);

const leavesNoEmptyList = Effect.fn(function* leavesNoEmptyList() {
  const { fs, root, list } = yield* repositoryOf({ [LINKED_SKILL]: LINKED });
  yield* archiveRepository(() => Effect.succeedNone, root);
  const isThere = yield* fs.exists(list);

  expect(isThere).toBe(false);
}, Effect.scoped);

const keepsABrokenList = Effect.fn(function* keepsABrokenList() {
  const { fs, root, first, list } = yield* repositoryOf({
    [LINKED_SKILL]: ARCHIVED,
    [ARCHIVE_LIST]: "{",
  });
  yield* archiveRepository(() => Effect.succeedNone, root).pipe(Effect.flip);
  const text = yield* fs.readFileString(first);
  const written = yield* fs.readFileString(list);

  expect({ text, written }).toStrictEqual({ text: ARCHIVED, written: "{" });
}, Effect.scoped);

const keepsAnEdit = Effect.fn(function* keepsAnEdit() {
  const { fs, root, first } = yield* repositoryOf({ [LINKED_SKILL]: LINKED });
  const edit = fs.writeFileString(first, `Edited.\n\n${LINKED}`);
  yield* archiveRepository(() => savedAfter(edit), root);
  const text = yield* fs.readFileString(first);

  expect(text).toBe(`Edited.\n\n${LINKED}`);
}, Effect.scoped);

const skipsAGoneDocument = Effect.fn(function* skipsAGoneDocument() {
  const { fs, root, first, second } = yield* repositoryOf({
    [LINKED_SKILL]: ARCHIVED,
    [OTHER_SKILL]: ARCHIVED,
  });
  yield* fs.remove(first);
  yield* archiveRepository(() => Effect.succeedNone, root);
  const isThere = yield* fs.exists(first);
  const text = yield* fs.readFileString(second);

  expect({ isThere, text }).toStrictEqual({ isThere: false, text: LINKED });
}, Effect.scoped);

const leavesOtherEncodings = Effect.fn(function* leavesOtherEncodings() {
  const { fs, root, first } = yield* repositoryOf({ [LINKED_SKILL]: LINKED });
  const bytes = Buffer.from(`${ARCHIVED}caf\u00E9\n`, "latin1");
  yield* fs.writeFile(first, bytes);
  yield* archiveRepository(() => Effect.succeedSome(TIMESTAMP), root);
  const written = yield* fs.readFile(first);

  expect(Arr.fromIterable(written)).toStrictEqual(Arr.fromIterable(bytes));
}, Effect.scoped);

const asksOnce = Effect.fn(function* asksOnce() {
  const { root } = yield* repositoryOf({
    [LINKED_SKILL]: `${LINKED}\n<${PAGE}>\n`,
    [OTHER_SKILL]: LINKED,
  });
  const ask = archiveRepository(() => Effect.succeedSome(TIMESTAMP), root).pipe(
    Effect.map(Arr.map(({ url }) => url)),
  );
  const first = yield* ask;
  const second = yield* ask;

  expect({ first, second }).toStrictEqual({ first: [PAGE], second: [] });
}, Effect.scoped);

const keepsAccountPages = Effect.fn(function* keepsAccountPages() {
  const { fs, root, list } = yield* repositoryOf({
    [LINKED_SKILL]: `<${ACCOUNT_PAGE}>\n\n<${SHARED_PAGE}>\n`,
  });
  const asked = yield* archiveRepository(() => Effect.succeedSome(TIMESTAMP), root).pipe(
    Effect.map(Arr.map(({ url }) => url)),
  );
  const written = yield* fs.readFileString(list);

  expect(asked).toStrictEqual([SHARED_PAGE]);
  expect(written).not.toContain(ACCOUNT_PAGE);
}, Effect.scoped);

layer(Layer.merge(nodeServices, FetchHttpClient.layer))("archiveRepository", (it) => {
  it.effect("lists the copy of each linked page and leaves the link as it is", () =>
    listsSavedPages(),
  );

  it.effect("moves the copies that links point to into the list, without unlinked pages", () =>
    movesCopies(),
  );

  it.effect("writes no list when no page has a copy", () => leavesNoEmptyList());

  it.effect("fails on a list that it cannot read, before it changes a file", () =>
    keepsABrokenList(),
  );

  it.effect("keeps an edit made while it waits for a snapshot", () => keepsAnEdit());

  it.effect("skips a document that git lists and that is gone", () => skipsAGoneDocument());

  it.effect("leaves a document that is not UTF-8 byte for byte", () => leavesOtherEncodings());

  it.effect("asks once for a page, and for none on a second run", () => asksOnce());

  it.effect("never asks for a copy of a page that only its account opens", () =>
    keepsAccountPages(),
  );
});
