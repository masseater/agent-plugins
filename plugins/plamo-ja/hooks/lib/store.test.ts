import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { localStore } from "@r_masseater/node-repo/local-state";
import { Array as Arr, Clock, Duration, Effect, FileSystem, Layer, Option } from "effect";
import { Digest } from "effect/crypto";
import { SqlClient } from "effect/sql";

import { emptyMessageState } from "./message-state.ts";
import { pruneMessages, readMessage, writeMessage } from "./messages.ts";
import type { TranslationPair } from "./schema.ts";
import {
  appendHistory,
  clearHistory,
  history,
  isOn,
  markIssued,
  rewriteMode,
  setOn,
  setRewriteMode,
  wasIssued,
} from "./store.ts";

/** @hime5 plamo-ja.hooks.lib.store.test.translation */
const TRANSLATION = { en: "Hi.", ja: "やあ。" };
/** @hime5 plamo-ja.hooks.lib.store.test.small */
const SMALL = { en: "aaaa", ja: "bbbb" };
/** @hime5 plamo-ja.hooks.lib.store.test.later */
const LATER = { en: "cccc", ja: "dddd" };
/** @hime5 plamo-ja.hooks.lib.store.test.long-translation */
const LONG_TRANSLATION = { en: "12345", ja: "12345" };
/** @hime5 plamo-ja.hooks.lib.store.test.roomy */
const ROOMY = 100;
/** @hime5 plamo-ja.hooks.lib.store.test.tight */
const TIGHT = 20;
/** @hime5 plamo-ja.hooks.lib.store.test.sixty */
const SIXTY = 60;
/** @hime5 plamo-ja.hooks.lib.store.test.sole-count */
const SOLE_COUNT = 1;
/** @hime5 plamo-ja.hooks.lib.store.test.kept-entries */
const KEPT_ENTRIES = 3;
/** @hime5 plamo-ja.hooks.lib.store.test.under-limit */
const UNDER_LIMIT = 4;
/** @hime5 plamo-ja.hooks.lib.store.test.over-limit */
const OVER_LIMIT = 6;
/** @hime5 plamo-ja.hooks.lib.store.test.old-days */
const OLD_DAYS = 2;
/** @hime5 plamo-ja.hooks.lib.store.test.old */
const OLD = Duration.days(OLD_DAYS);
/** @hime5 plamo-ja.hooks.lib.store.test.greeting */
const GREETING = ["こんにちは"];
/** @hime5 plamo-ja.hooks.lib.store.test.test-services */
const TestServices = Layer.mergeAll(nodeServices, Digest.layerWebCrypto);

const freshStore = (): ReturnType<typeof localStore> =>
  Layer.unwrap(
    Effect.gen(function* inTemporaryDirectory() {
      const fs = yield* FileSystem.FileSystem;
      const directory = yield* fs.makeTempDirectoryScoped({ prefix: "plamo-ja-" });
      return localStore({ in: directory, name: "sessions" });
    }).pipe(Effect.orDie),
  ).pipe(Layer.provide(nodeServices));

const appendedTimes = (times: number, pair: TranslationPair): ReturnType<typeof appendHistory> =>
  Effect.forEach(
    Arr.makeBy(times, () => pair),
    (one) => appendHistory("s", [one]),
    { concurrency: 1, discard: true },
  );

const modesOf = Effect.fn(function* modesOf(defaultOn: boolean) {
  const first = yield* isOn("a", defaultOn);
  const other = yield* isOn("b", defaultOn);
  return [first, other];
});

const aged = Effect.fn(function* aged(id: string) {
  const now = yield* Clock.currentTimeMillis;
  const old = now - Duration.toMillis(OLD);
  const sql = yield* SqlClient.SqlClient;
  yield* sql`UPDATE messages SET at = ${old} WHERE id = ${id}`;
});

layer(TestServices)("Store のモード", (it) => {
  it.effect("セッションごとにモードを切り替える", () =>
    Effect.gen(function* modes() {
      const before = yield* modesOf(false);
      yield* setOn("a", true);
      const on = yield* modesOf(false);
      yield* setOn("a", false);
      const off = yield* modesOf(false);

      expect([before, on, off]).toStrictEqual([
        [false, false],
        [true, false],
        [false, false],
      ]);
    }).pipe(Effect.provide([freshStore()])),
  );

  it.effect("既定でオンのときも、off にしたセッションはオフのまま", () =>
    Effect.gen(function* defaults() {
      const before = yield* isOn("a", true);
      yield* setOn("a", false);
      const off = yield* isOn("a", true);
      yield* setOn("a", true);
      const on = yield* isOn("a", true);

      expect([before, off, on]).toStrictEqual([true, false, true]);
    }).pipe(Effect.provide([freshStore()])),
  );
});

layer(TestServices)("Store の履歴", (it) => {
  it.effect("履歴を足し、reset で消す", () =>
    Effect.gen(function* resets() {
      yield* appendHistory("s", [TRANSLATION]);
      const kept = yield* history("s", ROOMY);
      yield* clearHistory("s");
      const cleared = yield* history("s", ROOMY);

      expect([kept, cleared]).toStrictEqual([[TRANSLATION], []]);
    }).pipe(Effect.provide([freshStore()])),
  );

  it.effect("落とした後は、上限を超えるまで先頭を変えない", () =>
    Effect.gen(function* keeps() {
      yield* appendedTimes(UNDER_LIMIT, SMALL);
      const dropped = yield* history("s", TIGHT);
      yield* appendHistory("s", [LATER]);
      const kept = yield* history("s", TIGHT);

      expect(dropped).toHaveLength(SOLE_COUNT);
      expect(kept).toStrictEqual([SMALL, LATER]);
    }).pipe(Effect.provide([freshStore()])),
  );

  it.effect("上限に収まれば全部を返し、超えたら上限の半分まで一度に落とす", () =>
    Effect.gen(function* trims() {
      yield* appendedTimes(OVER_LIMIT, LONG_TRANSLATION);
      const all = yield* history("s", SIXTY);
      yield* appendedTimes(UNDER_LIMIT, LONG_TRANSLATION);
      const trimmed = yield* history("s", SIXTY);

      expect([all.length, trimmed.length]).toStrictEqual([OVER_LIMIT, KEPT_ENTRIES]);
    }).pipe(Effect.provide([freshStore()])),
  );
});

layer(TestServices)("Store の書き換え状態", (it) => {
  it.effect("訳して渡した本文をセッションごとに覚え、reset で忘れる", () =>
    Effect.gen(function* issued() {
      const before = yield* wasIssued("s", GREETING);
      yield* markIssued("s", GREETING);
      const marked = yield* wasIssued("s", GREETING);
      const other = yield* wasIssued("t", GREETING);
      yield* clearHistory("s");
      const cleared = yield* wasIssued("s", GREETING);

      expect([before, marked, other, cleared]).toStrictEqual([false, true, false, false]);
    }).pipe(Effect.provide([freshStore()])),
  );

  it.effect("書き換えの可否をセッションごとに持つ", () =>
    Effect.gen(function* rewriteModes() {
      const unknown = yield* rewriteMode("s");
      yield* setRewriteMode("s", "refused");
      const refused = yield* rewriteMode("s");

      expect([unknown, refused]).toStrictEqual(["unknown", "refused"]);
    }).pipe(Effect.provide([freshStore()])),
  );
});

layer(TestServices)("メッセージの状態", (it) => {
  it.effect("1 日より古いメッセージの状態だけを消す", () =>
    Effect.gen(function* prunes() {
      const fence = { fence: Option.some("```"), done: {} };
      yield* writeMessage("old", emptyMessageState);
      yield* writeMessage("new", fence);
      yield* aged("old");
      yield* pruneMessages();
      const pruned = yield* readMessage("old");
      const kept = yield* readMessage("new");

      expect([pruned, kept]).toStrictEqual([emptyMessageState, fence]);
    }).pipe(Effect.provide([freshStore()])),
  );
});
