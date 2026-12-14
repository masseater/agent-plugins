import { tmpdir } from "node:os";

import { withSqliteStore } from "@r_masseater/node-repo/sqlite-store";
import type { SqliteStore } from "@r_masseater/node-repo/sqlite-store";
import { Array as Arr, Config, Effect, Option, Path, Schema } from "effect";
import { KeyValueStore } from "effect/persistence";
import type { SqlError } from "effect/sql";

/** @hime5 cogload.related-skills.lib.state.store-file */
const STORE_FILE = "related-skills.db";

/** @hime5 cogload.related-skills.lib.state.shown */
const Shown = Schema.Array(Schema.String);

/** @internal */
export const stateDirectory = Effect.fn("stateDirectory")(function* stateDirectory() {
  const path = yield* Path.Path;
  const fallback = path.join(tmpdir(), "cogload");
  return yield* Config.NonEmptyString("CLAUDE_PLUGIN_DATA").pipe(Config.withDefault(fallback));
});

/** @internal */
export const inState = <Value, Failure, Requirements>(
  directory: string,
  use: Effect.Effect<Value, Failure, Requirements>,
): Effect.Effect<
  Value,
  Failure | SqlError.SqlError,
  Exclude<Requirements, SqliteStore> | Path.Path
> =>
  Effect.gen(function* stored() {
    const path = yield* Path.Path;
    const file = path.join(directory, STORE_FILE);
    return yield* use.pipe(withSqliteStore({ file }));
  });

const shownKey = (session: string): string => `shown\u0000${session}`;

/** @internal */
export const readShown = Effect.fn("readShown")(function* readShown(
  directory: string,
  session: string,
) {
  const names = yield* inState(
    directory,
    Effect.gen(function* read() {
      const kvs = yield* KeyValueStore.KeyValueStore;
      return yield* KeyValueStore.toSchemaStore(kvs, Shown).get(shownKey(session));
    }),
  ).pipe(
    Effect.map(Option.getOrElse((): readonly string[] => [])),
    Effect.orElseSucceed((): readonly string[] => []),
  );
  return new Set(names);
});

/** @internal */
export const recordShown = Effect.fn("recordShown")(function* recordShown(
  directory: string,
  session: string,
  shown: ReadonlySet<string>,
) {
  yield* inState(
    directory,
    Effect.gen(function* recorded() {
      const kvs = yield* KeyValueStore.KeyValueStore;
      yield* KeyValueStore.toSchemaStore(kvs, Shown).set(
        shownKey(session),
        Arr.fromIterable(shown),
      );
    }),
  );
}, Effect.ignore());
