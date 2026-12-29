import { Effect, Function as Fn, Option, Predicate, pipe } from "effect";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.map-methods.name */
const NAME = "getOrInsertComputed";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.map-methods.entries */
interface Entries {
  readonly get: (key: unknown) => unknown;
  readonly set: (key: unknown, value: unknown) => unknown;
}

const insertedInto = (entries: Entries, key: unknown, make: (key: unknown) => unknown): unknown =>
  pipe(
    Option.fromUndefinedOr(entries.get(key)),
    Option.match({
      onNone: () => {
        const made = make(key);
        entries.set(key, made);
        return made;
      },
      onSome: Fn.identity,
    }),
  );

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.map-methods.method */
const method = {
  [NAME](this: Entries, key: unknown, make: (key: unknown) => unknown): unknown {
    return insertedInto(this, key, make);
  },
};

/**
 * @internal
 * @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.map-methods.add-map-methods
 */
export const addMapMethods = Effect.sync(() => {
  for (const { prototype } of [Map, WeakMap]) {
    if (!Predicate.hasProperty(prototype, NAME)) {
      Object.defineProperty(prototype, NAME, { value: method[NAME] });
    }
  }
});
