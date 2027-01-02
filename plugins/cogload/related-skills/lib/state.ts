import { localStore } from "@r_masseater/node-repo/local-state";
import { Array as Arr, Effect, Option, Schema } from "effect";
import { KeyValueStore } from "effect/persistence";

/**
 * @hime5 cogload.related-skills.lib.state.related-store
 * @internal
 */
export const relatedStore = localStore({ owner: "cogload", name: "related-skills" });

/** @hime5 cogload.related-skills.lib.state.shown */
const Shown = Schema.Array(Schema.String);

/** @hime5 cogload.related-skills.lib.state.shown-store */
const shownStore = KeyValueStore.KeyValueStore.pipe(
  Effect.map((store) => KeyValueStore.toSchemaStore(store, Shown)),
);

const shownKey = (session: string): string => `shown\u0000${session}`;

/** @internal */
export const readShown = Effect.fn(function* readShown(session: string) {
  const store = yield* shownStore;
  const names = yield* store.get(shownKey(session)).pipe(
    Effect.map(Option.getOrElse((): readonly string[] => [])),
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed((): readonly string[] => []),
  );
  return new Set(names);
});

/** @internal */
export const recordShown = Effect.fn(
  function* recordShown(session: string, shown: ReadonlySet<string>) {
    const store = yield* shownStore;
    yield* store.set(shownKey(session), Arr.fromIterable(shown));
  },
  Effect.ignore({ log: "Debug" }),
);
