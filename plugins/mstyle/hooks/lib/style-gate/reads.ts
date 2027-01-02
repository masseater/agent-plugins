import { localStore } from "@r_masseater/node-repo/local-state";
import { Effect, Option, Schema } from "effect";
import { KeyValueStore } from "effect/persistence";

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

/** @hime5 mstyle.hooks.lib.reads.stored */
const stored = localStore({ owner: "mstyle", name: "reads" });

/** @hime5 mstyle.hooks.lib.reads.of-sessions */
const ofSessions = KeyValueStore.KeyValueStore.pipe(
  Effect.map((store) => KeyValueStore.toSchemaStore(store, ReadsSchema)),
);

/** @internal */
export const loadReads = (session: string): Effect.Effect<Reads> =>
  ofSessions.pipe(
    Effect.flatMap((sessions) => sessions.get(session)),
    Effect.provide([stored]),
    Effect.map(Option.getOrElse(() => NOTHING_READ)),
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => NOTHING_READ),
  );

/** @internal */
export const saveReads = Effect.fn(
  function* saveReads(session: string, reads: Reads) {
    const sessions = yield* ofSessions;
    yield* sessions.set(session, reads);
  },
  Effect.provide([stored]),
);
