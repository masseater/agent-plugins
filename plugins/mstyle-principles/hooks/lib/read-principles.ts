import { localStore } from "@r_masseater/node-repo/local-state";
import { Array as Arr, Console, Effect, Option, Schema, String as Str } from "effect";
import { KeyValueStore } from "effect/persistence";
import { SqlClient } from "effect/sql";

/** @hime5 mstyle-principles.hooks.lib.read-principles.reader */
export type Reader = Readonly<{ session_id: string; agent_id?: string | undefined }>;

/** @hime5 mstyle-principles.hooks.lib.read-principles.files */
const Files = Schema.Array(Schema.String);

/** @hime5 mstyle-principles.hooks.lib.read-principles.stored */
const stored = localStore({ owner: "mstyle-principles", name: "read-principles" });

/** @hime5 mstyle-principles.hooks.lib.read-principles.of-readers */
const ofReaders = KeyValueStore.KeyValueStore.pipe(
  Effect.map((store) => KeyValueStore.toSchemaStore(store, Files)),
);

const nothingRead = (): readonly string[] => [];

const reportFailure = ({ message }: Readonly<{ message: string }>): Effect.Effect<void> =>
  Console.error(`mstyle-principles: ${message}`);

const keyOf = ({ session_id, agent_id = "" }: Reader): string => `${session_id}\u0000${agent_id}`;

/** @internal */
export const readPrinciples = (reader: Reader): Effect.Effect<readonly string[]> =>
  ofReaders.pipe(
    Effect.flatMap((readers) => readers.get(keyOf(reader))),
    Effect.provide([stored]),
    Effect.map(Option.getOrElse(nothingRead)),
    Effect.tapError(reportFailure),
    Effect.orElseSucceed(nothingRead),
  );

/** @internal */
export const recordPrinciple = Effect.fn(
  function* recordPrinciple(reader: Reader, principle: string) {
    if (Str.isEmpty(reader.session_id)) {
      return;
    }
    const sql = yield* SqlClient.SqlClient;
    const readers = yield* ofReaders;
    const adding = Effect.gen(function* adding() {
      const before = yield* readers.get(keyOf(reader));
      const files = Option.getOrElse(before, nothingRead);
      yield* readers.set(keyOf(reader), Arr.dedupe([...files, principle]));
    });
    yield* sql.withTransaction(adding);
  },
  (recording) =>
    recording.pipe(Effect.provide([stored]), Effect.tapError(reportFailure), Effect.ignore),
);
