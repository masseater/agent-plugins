import { Effect, Option, pipe } from "effect";

import { makeDraft } from "./draft.ts";
import { openRepository } from "./git.ts";
import { writeHome } from "./place.ts";
import type { Home } from "./place.ts";
import { readState } from "./state.ts";
import { branchOf, fetchTree } from "./store.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.moves.check-limit */
const CHECK_LIMIT = "8 seconds";

const activeOf = Effect.fn(function* activeOf({ repository, project }: Home) {
  const directory = yield* openRepository(repository);
  const tree = yield* fetchTree(directory, branchOf(project));
  const state = yield* readState(makeDraft(tree));
  return pipe(
    state,
    Option.map(({ active }) => active),
  );
});

/** @internal */
export const movedTo = Effect.fn(function* movedTo(home: Home) {
  const active = yield* activeOf(home).pipe(
    Effect.timeout(CHECK_LIMIT),
    Effect.orElseSucceed(() => Option.fromUndefinedOr(home.movedTo)),
  );
  const elsewhere = pipe(
    active,
    Option.filter((project) => project !== home.self),
  );
  if (Option.isSome(elsewhere)) {
    yield* writeHome({ ...home, movedTo: elsewhere.value });
  }
  return elsewhere;
});
