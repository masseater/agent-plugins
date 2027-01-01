import { Effect, Option } from "effect";

import { openBranch, saveBranch } from "./branch.ts";
import { writeReadme } from "./front-page.ts";
import { openRepository, retryRejected } from "./git.ts";
import { adopt } from "./members.ts";
import type { Home } from "./place.ts";
import { takeThread } from "./threads.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.take.taking */
export interface Taking {
  readonly thread: string;
  readonly by: string;
}

const attempt = Effect.fn(function* attempt(
  directory: string,
  { project }: Home,
  { thread, by }: Taking,
) {
  const draft = yield* openBranch(directory, project);
  const state = yield* adopt(draft);
  yield* takeThread(draft, { thread, by });
  if (Option.isSome(state)) {
    yield* writeReadme(draft, state.value);
  }
  const message = `${by} が ${thread} を続ける`;
  yield* saveBranch(draft, { project, files: draft.changed(), message });
});

/** @internal */
export const continueThread = Effect.fn(function* continueThread(home: Home, taking: Taking) {
  const directory = yield* openRepository(home.repository);
  yield* attempt(directory, home, taking).pipe(Effect.retry(retryRejected));
});
