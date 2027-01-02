import { Effect, Option } from "effect";

import { makeDraft } from "./draft.ts";
import type { Draft } from "./draft.ts";
import { push } from "./git.ts";
import { splitLarge } from "./parts.ts";
import { branchOf, commitFiles, fetchTree } from "./store.ts";
import type { Files } from "./store.ts";

/** @internal */
export const openBranch = Effect.fn(function* openBranch(directory: string, project: string) {
  const tree = yield* fetchTree(directory, branchOf(project));
  return makeDraft(tree);
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.branch.change */
export interface BranchChange {
  readonly project: string;
  readonly files: Files;
  readonly message: string;
}

/** @internal */
export const saveBranch = Effect.fn(function* saveBranch(
  { tree }: Draft,
  { project, files, message }: BranchChange,
) {
  const parts = yield* splitLarge(tree, files);
  const commit = yield* commitFiles(tree, parts, message);
  yield* push(tree.directory, commit, branchOf(project));
  return makeDraft({ directory: tree.directory, commit: Option.some(commit) });
});
