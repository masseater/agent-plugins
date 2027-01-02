import { Array as Arr, Effect, Option, Schema, pipe } from "effect";

import { pretty } from "#hooks/lib/place.ts";
import type { Home } from "#hooks/lib/place.ts";

import type { Draft } from "./draft.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.state.file */
const FILE = "state.json";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.state.state-schema */
const StateSchema = Schema.Struct({
  projects: Schema.Array(Schema.String),
  name: Schema.String,
});
export type State = typeof StateSchema.Type;

const decodeState = Schema.decodeUnknownOption(Schema.fromJsonString(StateSchema));

export const isShared = (state: Option.Option<State>, { project, self }: Home): boolean =>
  pipe(
    Option.toArray(state),
    Arr.flatMap(({ projects }) => projects),
    Arr.append(project),
    Arr.some((member) => member !== self),
  );

/** @internal */
export const readState = Effect.fn(function* readState(draft: Draft) {
  const text = yield* draft.read(FILE);
  return pipe(
    text,
    Option.flatMap((found) => decodeState(found)),
  );
});

/** @internal */
export const writeState = Effect.fn(function* writeState(draft: Draft, state: State) {
  yield* draft.set(FILE, pretty(state));
});
