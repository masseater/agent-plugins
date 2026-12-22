import { localStore } from "@r_masseater/node-repo/local-state";
import { Effect, Option } from "effect";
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

/** @hime5 mstyle.hooks.lib.invoked-store.invoked */
const invoked = localStore({ owner: "mstyle", name: "invoked-skills" });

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
  Failure | KeyValueStore.KeyValueStoreError | Schema.SchemaError,
  Needs | FileSystem.FileSystem | Digest.Digest
> =>
  Effect.gen(function* holding() {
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
  }).pipe(
    Effect.provide([invoked]),
    Effect.catchTag("SqlError", () => Effect.succeed(Option.none<Value>())),
  );
