import { tmpdir } from "node:os";

import { inSqliteStore } from "@r_masseater/node-repo/sqlite-store";
import type { SqliteStore } from "@r_masseater/node-repo/sqlite-store";
import { Config, Effect, Option, Path, Schema, String as Str, pipe } from "effect";
import { KeyValueStore } from "effect/persistence";
import type { SqlError } from "effect/sql";

/** @hime5 mstyle.hooks.lib.reads.reads-schema */
const ReadsSchema = Schema.Struct({ style: Schema.Boolean, usecase: Schema.Boolean });

export type Reads = typeof ReadsSchema.Type;

export const NOTHING_READ: Reads = { style: false, usecase: false };

export const mergeReads = (before: Reads, now: Reads): Reads => ({
  style: before.style || now.style,
  usecase: before.usecase || now.usecase,
});

export const readsChanged = (before: Reads, after: Reads): boolean =>
  before.style !== after.style || before.usecase !== after.usecase;

/** @hime5 mstyle.hooks.lib.reads.store-file */
const STORE_FILE = "reads.db";

const nonEmptyEnv = (name: string): Config.Config<Option.Option<string>> =>
  Config.option(Config.String(name)).pipe(
    Config.map((value) => pipe(value, Option.map(Str.trim), Option.filter(Str.isNonEmpty))),
  );

const inReads = <Value, Failure, Requirements>(
  use: (
    store: KeyValueStore.SchemaStore<typeof ReadsSchema>,
  ) => Effect.Effect<Value, Failure, Requirements>,
): Effect.Effect<
  Value,
  Failure | SqlError.SqlError | Config.ConfigError,
  Exclude<Requirements, SqliteStore> | Path.Path
> =>
  Effect.gen(function* stored() {
    const path = yield* Path.Path;
    const claudeData = yield* nonEmptyEnv("CLAUDE_PLUGIN_DATA");
    const pluginData = yield* nonEmptyEnv("PLUGIN_DATA");
    const base = pipe(
      claudeData,
      Option.orElse(() => pluginData),
      Option.getOrElse(() => tmpdir()),
    );
    return yield* inSqliteStore({ file: path.join(base, STORE_FILE) }, (kvs) =>
      use(KeyValueStore.toSchemaStore(kvs, ReadsSchema)),
    );
  });

/** @internal */
export const loadReads = Effect.fn("loadReads")(function* loadReads(session: string) {
  return yield* inReads((store) => store.get(session)).pipe(
    Effect.map(Option.getOrElse(() => NOTHING_READ)),
    Effect.orElseSucceed(() => NOTHING_READ),
  );
});

/** @internal */
export const saveReads = Effect.fn("saveReads")(function* saveReads(session: string, reads: Reads) {
  yield* inReads((store) => store.set(session, reads));
});
