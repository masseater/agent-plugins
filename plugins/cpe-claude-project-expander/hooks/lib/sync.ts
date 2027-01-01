import { Array as Arr, Effect, Record as Rec, pipe } from "effect";

import { openBranch } from "./branch.ts";
import type { Draft } from "./draft.ts";
import { pullFiles } from "./folder.ts";
import { openRepository } from "./git.ts";
import { layOut } from "./incoming.ts";
import { readManifest } from "./manifest.ts";
import { adopt } from "./members.ts";
import { meetPages } from "./mirrors.ts";
import type { Home } from "./place.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.sync.limit */
const LIMIT = "20 seconds";

/** @internal */
export const arrive = Effect.fn(function* arrive(
  draft: Draft,
  home: Home,
  ignored: readonly string[],
) {
  const { conflicts, told } = yield* pullFiles(draft, home, ignored);
  const pages = yield* meetPages(draft, home.self, told);
  yield* layOut(draft, home, { pages, conflicts });
  return pipe(
    [...pages, ...conflicts],
    Arr.map(({ key }) => key),
  );
});

const synced = Effect.fn(function* synced(home: Home) {
  const { at, files, ignored } = yield* readManifest(home.project);
  if (at === "" && Rec.isEmptyReadonlyRecord(files)) {
    return;
  }
  const directory = yield* openRepository(home.repository);
  const draft = yield* openBranch(directory, home.project);
  yield* adopt(draft);
  yield* arrive(draft, home, ignored);
});

/** @internal */
export const syncNow = Effect.fn(function* syncNow(home: Home) {
  yield* synced(home).pipe(Effect.timeout(LIMIT), Effect.ignore);
});
