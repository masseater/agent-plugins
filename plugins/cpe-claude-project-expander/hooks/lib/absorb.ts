import { Array as Arr, Effect, Option, Record as Rec, String as Str, pipe } from "effect";

import { fetchBlobs, shasUnder } from "./blobs.ts";
import { openBranch } from "./branch.ts";
import type { Draft } from "./draft.ts";
import { adopt } from "./members.ts";
import { mirrorFile, mirrorFolder, withoutAgreement } from "./mirrors.ts";
import { readThreads, writeThreads } from "./threads.ts";
import { CHAT } from "./wake.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.absorb.threads */
const THREADS = "threads";

const isShared = (name: string): boolean =>
  name === `${THREADS}/${CHAT}/log.md` || name === `${THREADS}/${CHAT}/history.jsonl`;

const isOwn =
  (self: string) =>
  (name: string): boolean =>
    Str.startsWith(`${THREADS}/`)(name) || Str.startsWith(`${mirrorFolder(self)}/`)(name);

const copyText = Effect.fn(function* copyText(from: Draft, to: Draft, name: string) {
  const text = yield* from.read(name);
  const before = yield* to.read(name);
  const kept = pipe(
    before,
    Option.filter(() => isShared(name)),
    Option.getOrElse(() => ""),
  );
  if (Option.isSome(text)) {
    yield* to.set(name, `${kept}${text.value}`);
  }
});

const fetchTexts = Effect.fn(function* fetchTexts({ tree }: Draft) {
  const stored = yield* shasUnder(tree, ".");
  const texts = pipe(
    stored,
    Rec.filter((_sha, name) => !Str.startsWith("files/")(name)),
  );
  yield* fetchBlobs(tree.directory, Rec.values(texts));
  return Rec.keys(texts);
});

const copyTexts = Effect.fn(function* copyTexts(from: Draft, to: Draft, self: string) {
  const stored = yield* fetchTexts(from);
  yield* adopt(from);
  const names = pipe([...stored, ...from.changed().keys()], Arr.dedupe, Arr.filter(isOwn(self)));
  yield* Effect.forEach(names, (name) => copyText(from, to, name), {
    concurrency: 1,
    discard: true,
  });
});

/** @internal */
export const absorb = Effect.fn(function* absorb(directory: string, draft: Draft, self: string) {
  const old = yield* openBranch(directory, self);
  yield* copyTexts(old, draft, self);
  const mirrors = yield* old.read(mirrorFile(self));
  if (Option.isSome(mirrors)) {
    yield* draft.set(mirrorFile(self), withoutAgreement(mirrors.value));
  }
  const added = yield* readThreads(old);
  const threads = yield* readThreads(draft);
  yield* writeThreads(draft, { ...added, ...threads });
});
