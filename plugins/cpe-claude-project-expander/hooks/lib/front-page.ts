import { markdownTable } from "@r_masseater/quinvaro";
import {
  Array as Arr,
  Boolean as Bool,
  Effect,
  Option,
  Order,
  Predicate,
  Record as Rec,
  pipe,
} from "effect";

import type { Draft } from "./draft.ts";
import { minute } from "./log.ts";
import { readSkipped } from "./skipped.ts";
import type { Skipped } from "./skipped.ts";
import type { State } from "./state.ts";
import { readThreads } from "./threads.ts";
import type { Thread } from "./threads.ts";
import { CHAT } from "./wake.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.front-page.file */
const FILE = "README.md";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.front-page.updated */
const UPDATED = "最後の動き（UTC）";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.front-page.before */
const BEFORE = "登録より前の会話";

const latestFirst = Order.mapInput(
  Order.flip(Order.String),
  ([, { updated }]: readonly [string, Thread]) => updated,
);

const historyOf = (id: string, { whole, logged }: Thread): string => {
  if (logged && id !== CHAT) {
    return "";
  }
  if (Predicate.isUndefined(whole)) {
    return "読んでいない";
  }
  const reach = Bool.match(whole, { onTrue: () => "全部ある", onFalse: () => "古い分が無い" });
  return `[${reach}](threads/${id}/history.jsonl)`;
};

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.front-page.taken */
const TAKEN = "別のスレッドが続けている";

export const conditionOf = ({ resolved, takenBy }: Thread): string => {
  if (resolved) {
    return "終わり";
  }
  return Option.match(Option.fromUndefinedOr(takenBy), {
    onNone: () => "続いている",
    onSome: (by) => `${TAKEN}（${by}）`,
  });
};

const rowOf = ([id, thread]: readonly [string, Thread]): Readonly<Record<string, string>> => ({
  スレッド: Bool.match(thread.logged, {
    onTrue: () => `[${thread.title}](threads/${id}/log.md)`,
    onFalse: () => thread.title,
  }),
  状態: conditionOf(thread),
  プロジェクト: thread.project ?? "",
  [UPDATED]: minute(thread.updated),
  [BEFORE]: historyOf(id, thread),
});

const skippedSections = (skipped: Skipped): readonly string[] => {
  const rows = pipe(
    Rec.toEntries(skipped),
    Arr.map(([ファイル, バイト]) => ({ ファイル, バイト })),
  );
  return Bool.match(Arr.isReadonlyArrayEmpty(rows), {
    onTrue: () => [],
    onFalse: () => [
      "## 大きいので写していないファイル",
      markdownTable(["ファイル", "バイト"])(rows),
    ],
  });
};

/** @internal */
export const writeReadme = Effect.fn(function* writeReadme(draft: Draft, state: State) {
  const skipped = yield* readSkipped(draft);
  const threads = yield* readThreads(draft);
  const rows = pipe(Rec.toEntries(threads), Arr.sortBy(latestFirst), Arr.map(rowOf));
  const sections = [
    `# ${state.name}`,
    `この記録を読み書きするプロジェクト: ${pipe(
      state.projects,
      Arr.map((project) => `\`${project}\``),
      Arr.join("、"),
    )}`,
    "- [自動メモリ](memory)\n- [ファイル](files)\n- [指示欄](instructions.md)\n- [そのほかの設定](settings.md)",
    "## スレッド",
    markdownTable(["スレッド", "状態", "プロジェクト", UPDATED, BEFORE])(rows),
    ...skippedSections(skipped),
  ];
  yield* draft.set(FILE, `${Arr.join(sections, "\n\n")}\n`);
});
