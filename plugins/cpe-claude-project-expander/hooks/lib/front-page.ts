import { markdownTable } from "@r_masseater/quinvaro";
import { Array as Arr, Boolean as Bool, Effect, Order, Record as Rec, pipe } from "effect";

import type { Draft } from "./draft.ts";
import { minute } from "./log.ts";
import type { Skipped } from "./skipped.ts";
import type { State } from "./state.ts";
import { readThreads } from "./threads.ts";
import type { Thread } from "./threads.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.front-page.file */
const FILE = "README.md";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.front-page.updated */
const UPDATED = "最後の動き（UTC）";

const latestFirst = Order.mapInput(
  Order.flip(Order.String),
  ([, { updated }]: readonly [string, Thread]) => updated,
);

const rowOf = ([id, { title, resolved, updated, logged }]: readonly [string, Thread]): Readonly<
  Record<string, string>
> => ({
  スレッド: Bool.match(logged, {
    onTrue: () => `[${title}](threads/${id}/log.md)`,
    onFalse: () => title,
  }),
  状態: Bool.match(resolved, { onTrue: () => "終わり", onFalse: () => "続いている" }),
  [UPDATED]: minute(updated),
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
export const writeReadme = Effect.fn(function* writeReadme(
  draft: Draft,
  state: State,
  skipped: Skipped,
) {
  const threads = yield* readThreads(draft);
  const rows = pipe(Rec.toEntries(threads), Arr.sortBy(latestFirst), Arr.map(rowOf));
  const sections = [
    `# ${state.name}`,
    `今進めているプロジェクト: \`${state.active}\``,
    "- [自動メモリ](memory)\n- [ファイル](files)\n- [名前、説明、指示](settings.md)",
    "## スレッド",
    markdownTable(["スレッド", "状態", UPDATED])(rows),
    ...skippedSections(skipped),
  ];
  yield* draft.set(FILE, `${Arr.join(sections, "\n\n")}\n`);
});
