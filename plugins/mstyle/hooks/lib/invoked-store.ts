import { tmpdir } from "node:os";

import { withSqliteStore } from "@r_masseater/node-repo/sqlite-store";
import { Config, Effect, Option, Path } from "effect";
import type { Schema, FileSystem } from "effect";
import type { Digest } from "effect/crypto";
import { KeyValueStore } from "effect/persistence";
import { SqlClient } from "effect/sql";

import { InvokedSkills, NO_SKILLS, scanLines } from "./invoked-skills.ts";
import type { InvokedState } from "./invoked-skills.ts";
import { completeLines } from "./telemetry.ts";
import { readFrom } from "./transcript-file.ts";

/** @hime5 mstyle.hooks.lib.invoked-store.nothing */
const NOTHING = 0;

/** @hime5 mstyle.hooks.lib.invoked-store.store-file */
const STORE_FILE = "invoked-skills.db";

const storeFile = Effect.fn("storeFile")(function* storeFile() {
  const path = yield* Path.Path;
  const base = yield* Config.NonEmptyString("CLAUDE_PLUGIN_DATA").pipe(
    Config.withDefault(tmpdir()),
  );
  return path.join(base, STORE_FILE);
});

const caughtUp = (
  state: InvokedState,
  transcript: string,
): Effect.Effect<InvokedState, never, FileSystem.FileSystem | Digest.Digest> =>
  Effect.flatMap(readFrom(transcript, state.offset), (bytes) => {
    const { text, consumed } = completeLines(bytes);
    if (consumed === NOTHING) {
      return Effect.succeed(state);
    }
    return Effect.flatMap(scanLines(state, text), (scanned) =>
      caughtUp({ ...scanned, offset: state.offset + consumed }, transcript),
    );
  });

/** @internal */
export const withInvokedSkills = <Value, Failure, Needs>(
  session: string,
  transcript: string,
  change: (state: InvokedState) => Effect.Effect<readonly [Value, InvokedState], Failure, Needs>,
): Effect.Effect<
  Option.Option<Value>,
  Failure | KeyValueStore.KeyValueStoreError | Schema.SchemaError | Config.ConfigError,
  Needs | FileSystem.FileSystem | Digest.Digest | Path.Path
> =>
  Effect.gen(function* withSkills() {
    const file = yield* storeFile();
    const held = Effect.gen(function* holding() {
      const sql = yield* SqlClient.SqlClient;
      const kvs = yield* KeyValueStore.KeyValueStore;
      const store = KeyValueStore.toSchemaStore(kvs, InvokedSkills);
      return yield* sql.withTransaction(
        Effect.gen(function* changing() {
          const before = yield* store.get(session);
          const state = yield* caughtUp(
            Option.getOrElse(before, () => NO_SKILLS),
            transcript,
          );
          const [value, after] = yield* change(state);
          yield* store.set(session, after);
          return Option.some(value);
        }),
      );
    });
    return yield* held.pipe(
      withSqliteStore({ file }),
      Effect.catchTag("SqlError", () => Effect.succeed(Option.none<Value>())),
    );
  });
