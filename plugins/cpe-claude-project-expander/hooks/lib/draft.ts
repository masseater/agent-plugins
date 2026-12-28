import { Effect, Option, Predicate, pipe } from "effect";

import { readFile } from "./store.ts";
import type { Bytes, Files, Tree } from "./store.ts";

type Reading = ReturnType<typeof readFile>;

/**
 * @internal
 * @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.draft.draft
 */
export interface Draft {
  readonly tree: Tree;
  readonly changed: () => Files;
  readonly read: (file: string) => Reading;
  readonly set: (file: string, bytes: Bytes) => Effect.Effect<void>;
  readonly remove: (file: string) => Effect.Effect<void>;
}

export const makeDraft = (tree: Tree): Draft => {
  const files = new Map<string, Option.Option<Bytes>>();
  return {
    tree,
    changed: () => files,
    read: (file) =>
      Option.match(Option.fromUndefinedOr(files.get(file)), {
        onNone: (): Reading => readFile(tree, file),
        onSome: (content): Reading =>
          Effect.succeed(pipe(content, Option.filter(Predicate.isString))),
      }),
    set: (file, bytes) =>
      Effect.sync(() => {
        files.set(file, Option.some(bytes));
      }),
    remove: (file) =>
      Effect.sync(() => {
        files.set(file, Option.none());
      }),
  };
};
