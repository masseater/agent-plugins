import { Effect, Option, Record as Rec, Schema, pipe } from "effect";

import type { Draft } from "./draft.ts";
import { pretty } from "./state.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.skipped.skipped-file */
const SKIPPED_FILE = "skipped.json";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.skipped.skipped */
export type Skipped = Readonly<Record<string, number>>;

const decodeSkipped = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Record(Schema.String, Schema.Finite)),
);

/** @internal */
export const addSkipped = Effect.fn(function* addSkipped(draft: Draft, found: Skipped) {
  const text = yield* draft.read(SKIPPED_FILE);
  const before = pipe(
    text,
    Option.flatMap((known) => decodeSkipped(known)),
    Option.getOrElse((): Skipped => ({})),
  );
  const skipped = { ...before, ...found };
  if (!Rec.isEmptyReadonlyRecord(found)) {
    yield* draft.set(SKIPPED_FILE, pretty(skipped));
  }
  return skipped;
});
