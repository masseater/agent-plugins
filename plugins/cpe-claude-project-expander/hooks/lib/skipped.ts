import { Array as Arr, Effect, Option, Record as Rec, Schema, String as Str, pipe } from "effect";

import type { Draft } from "./draft.ts";
import { pretty } from "./state.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.skipped.skipped-file */
const SKIPPED_FILE = "skipped.json";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.skipped.skipped */
export type Skipped = Readonly<Record<string, number>>;

const decodeSkipped = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Record(Schema.String, Schema.Finite)),
);

export const isIgnored =
  (ignored: readonly string[]) =>
  (name: string): boolean =>
    pipe(
      ignored,
      Arr.some((left) => name === left || Str.startsWith(`${left}/`)(name)),
    );

/** @internal */
export const addSkipped = Effect.fn(function* addSkipped(
  draft: Draft,
  found: Skipped,
  ignored: readonly string[] = [],
) {
  const text = yield* draft.read(SKIPPED_FILE);
  const before = pipe(
    text,
    Option.flatMap((known) => decodeSkipped(known)),
    Option.getOrElse((): Skipped => ({})),
  );
  const skipped = pipe(
    { ...before, ...found },
    Rec.toEntries,
    Arr.filter(([name]) => !isIgnored(ignored)(name)),
    Rec.fromEntries,
  );
  if (!Rec.isEmptyReadonlyRecord(found) || Rec.size(skipped) !== Rec.size(before)) {
    yield* draft.set(SKIPPED_FILE, pretty(skipped));
  }
  return skipped;
});
