import { Array as Arr, DateTime, Effect, Option, Record as Rec, Schema, pipe } from "effect";

import { inHome, nowIso, readText, writeText, pretty } from "./place.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.told.file */
const FILE = "told.json";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.told.again-after */
const AGAIN_AFTER = { hours: 1 };

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.told.told-schema */
const ToldSchema = Schema.Struct({
  version: Schema.String,
  first: Schema.String,
  last: Schema.String,
  ours: Schema.String,
});
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.told.told */
export type Told = Readonly<Record<string, typeof ToldSchema.Type>>;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.told.news */
export interface News {
  readonly key: string;
  readonly version: string;
  readonly ours?: string;
}

const decodeTold = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Record(Schema.String, ToldSchema)),
);

/** @internal */
export const readTold = Effect.fn(function* readTold() {
  const file = yield* inHome(FILE);
  const text = yield* readText(file);
  return pipe(
    text,
    Option.flatMap((found) => decodeTold(found)),
    Option.getOrElse((): Told => ({})),
  );
});

const knownOf = (told: Told, { key, version }: News): Option.Option<Told[string]> =>
  pipe(
    Rec.get(told, key),
    Option.filter((before) => before.version === version),
  );

export const isAnswered = (told: Told, news: News, at: string): boolean => {
  const { ours = "" } = news;
  return Option.exists(knownOf(told, news), (before) => at > before.first || before.ours !== ours);
};

const addTold = Effect.fn(function* addTold(told: Told, news: readonly News[]) {
  const at = yield* nowIso;
  const file = yield* inHome(FILE);
  const added = pipe(
    news,
    Arr.map((one) => {
      const { version, ours = "" } = one;
      const { first, ours: before } = Option.getOrElse(knownOf(told, one), () => ({
        first: at,
        ours,
      }));
      return [one.key, { version, first, ours: before, last: at }] as const;
    }),
    Rec.fromEntries,
  );
  yield* writeText(file, pretty({ ...told, ...added }));
});

/** @internal */
export const tellOnce = Effect.fn(function* tellOnce<Value extends News>(news: readonly Value[]) {
  const told = yield* readTold();
  const now = yield* DateTime.now;
  const limit = pipe(now, DateTime.subtract(AGAIN_AFTER), DateTime.formatIso);
  const due = pipe(
    news,
    Arr.filter((one) => !Option.exists(knownOf(told, one), ({ last }) => last > limit)),
  );
  if (Arr.isReadonlyArrayNonEmpty(due)) {
    yield* addTold(told, due);
  }
  return due;
});
