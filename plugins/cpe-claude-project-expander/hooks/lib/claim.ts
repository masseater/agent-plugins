import { Array as Arr, Effect, Record as Rec, Schema, pipe } from "effect";

import { makeDraft } from "./draft.ts";
import type { Draft } from "./draft.ts";
import { writeReadme } from "./front-page.ts";
import { push, retryRejected } from "./git.ts";
import { addSkipped } from "./skipped.ts";
import { readState, writeState } from "./state.ts";
import type { State } from "./state.ts";
import { branchOf, commitFiles, fetchTree } from "./store.ts";
import { readThreads } from "./threads.ts";

const taggedError = Schema.TaggedError;

export class NoProject extends taggedError<NoProject, { readonly brand: unique symbol }>()(
  "NoProject",
  { message: Schema.String },
) {}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.claim.continuation */
export interface Continuation {
  readonly project: string;
  readonly repository: string;
  readonly self: string;
}

const writeActive = Effect.fn(function* writeActive(draft: Draft, state: State) {
  const skipped = yield* addSkipped(draft, {});
  yield* writeState(draft, state);
  yield* writeReadme(draft, state, skipped);
  return skipped;
});

const claim = Effect.fn(function* claim(
  directory: string,
  { project, repository, self }: Continuation,
) {
  const tree = yield* fetchTree(directory, branchOf(project));
  const draft = makeDraft(tree);
  const { name, projects } = yield* readState(draft).pipe(
    Effect.flatMap(Effect.fromOption),
    Effect.catchTag("NoSuchElementError", () =>
      NoProject.make({ message: `${repository} に ${project} が無い。` }),
    ),
  );
  const skipped = yield* writeActive(draft, {
    name,
    active: self,
    projects: pipe([...projects, self], Arr.dedupe),
  });
  const commit = yield* commitFiles(tree, draft.changed(), `${self} で続きを始める`);
  yield* push(directory, commit, branchOf(project));
  const threads = yield* readThreads(draft);
  return { name, threads, skipped: Rec.keys(skipped) };
});

/** @internal */
export const claimProject = Effect.fn(function* claimProject(
  directory: string,
  continuation: Continuation,
) {
  return yield* claim(directory, continuation).pipe(Effect.retry(retryRejected));
});
