import { Effect, Formatter, Option, Schema, pipe } from "effect";

import type { Draft } from "./draft.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.state.file */
const FILE = "state.json";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.state.indent */
const INDENT = 2;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.state.state-schema */
const StateSchema = Schema.Struct({
  active: Schema.String,
  projects: Schema.Array(Schema.String),
  name: Schema.String,
  copied: Schema.optionalKey(Schema.String),
});
export type State = typeof StateSchema.Type;

const decodeState = Schema.decodeUnknownOption(Schema.fromJsonString(StateSchema));

export const pretty = (value: unknown): string =>
  `${Formatter.formatJson(value, { space: INDENT })}\n`;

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
