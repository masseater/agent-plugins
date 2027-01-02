import { Array as Arr, Effect, Option, pipe } from "effect";

import type { Home } from "#hooks/lib/place.ts";
import { readState, writeState } from "#hooks/lib/storage/index.ts";
import type { Draft, State } from "#hooks/lib/storage/index.ts";

import { adoptFirst } from "./mirrors.ts";
import { ownThreads } from "./threads.ts";

/** @internal */
export const adopt = Effect.fn(function* adopt(draft: Draft) {
  const known = yield* readState(draft);
  const first = pipe(
    known,
    Option.flatMap(({ projects }) => Arr.head(projects)),
  );
  if (Option.isSome(first)) {
    yield* adoptFirst(draft, first.value);
    yield* ownThreads(draft, first.value);
  }
  return known;
});

/** @internal */
export const enroll = Effect.fn(function* enroll(
  draft: Draft,
  { project, self }: Home,
  name: Option.Option<string>,
) {
  const known = yield* adopt(draft);
  const before = Option.getOrElse(known, (): State => ({ projects: [], name: project }));
  const state: State = {
    name: Option.getOrElse(name, () => before.name),
    projects: Arr.dedupe([project, ...before.projects, self]),
  };
  yield* writeState(draft, state);
  return state;
});
