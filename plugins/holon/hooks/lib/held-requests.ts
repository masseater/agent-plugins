import { localStore } from "@r_masseater/node-repo/local-state";
import { Array as Arr, Clock, Effect, Option, Schema, pipe } from "effect";
import { KeyValueStore } from "effect/persistence";

import { answersOf } from "./tool-answers.ts";
import type { Answer, Call } from "./tool-answers.ts";

/**
 * @hime5 holon-plugin.hooks.lib.held-requests.held-requests
 * @internal
 */
export const heldRequests = localStore({ owner: "holon", name: "held-requests" });

/** @hime5 holon-plugin.hooks.lib.held-requests.held */
const Held = Schema.Struct({
  id: Schema.Int,
  attempt: Schema.Int,
  confirmedAt: Schema.Int,
  isLost: Schema.Boolean,
});

export type HeldRequest = typeof Held.Type;

/** @hime5 holon-plugin.hooks.lib.held-requests.remembered */
const Remembered = Schema.Array(Held);

/** @hime5 agent-plugins.plugins.holon.hooks.lib.held-requests.store-of */
const storeOf = KeyValueStore.KeyValueStore.pipe(
  Effect.map((store) => KeyValueStore.toSchemaStore(store, Remembered)),
);

/** @internal */
export const requestsOf = Effect.fn(function* requestsOf(sessionId: string) {
  const store = yield* storeOf;
  const found = yield* store.get(sessionId);
  return Option.getOrElse(found, (): readonly HeldRequest[] => []);
});

const attemptOf = (held: readonly HeldRequest[], answer: Answer): Option.Option<number> =>
  pipe(
    Option.fromUndefinedOr(answer.attempt),
    Option.orElse(() =>
      pipe(
        held,
        Arr.findFirst(({ id }) => id === answer.id),
        Option.map(({ attempt }) => attempt),
      ),
    ),
  );

const after = (
  held: readonly HeldRequest[],
  answer: Answer,
  confirmedAt: number,
): readonly HeldRequest[] => {
  const others = pipe(
    held,
    Arr.filter(({ id }) => id !== answer.id),
  );
  if (answer.kind === "finished") {
    return others;
  }
  return Option.match(attemptOf(held, answer), {
    onNone: () => others,
    onSome: (attempt) => [
      ...others,
      { id: answer.id, attempt, confirmedAt, isLost: answer.kind === "lost" },
    ],
  });
};

const remember = Effect.fn(function* remember(sessionId: string, answer: Answer) {
  const store = yield* storeOf;
  const held = yield* requestsOf(sessionId);
  const now = yield* Clock.currentTimeMillis;
  yield* store.set(sessionId, after(held, answer, now));
});

/** @internal */
export const learn = Effect.fn(function* learn(sessionId: string, call: Call) {
  const held = yield* requestsOf(sessionId);
  yield* Effect.forEach(answersOf(call, held), (answer) => remember(sessionId, answer), {
    concurrency: 1,
    discard: true,
  });
});

/** @internal */
export const forgetLost = Effect.fn(function* forgetLost(sessionId: string) {
  const held = yield* requestsOf(sessionId);
  const kept = pipe(
    held,
    Arr.filter(({ isLost }) => !isLost),
  );
  if (kept.length < held.length) {
    const store = yield* storeOf;
    yield* store.set(sessionId, kept);
  }
});
