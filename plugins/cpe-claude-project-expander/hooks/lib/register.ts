import { run } from "@r_masseater/node-repo/process";
import { Effect, Schema, String as Str } from "effect";

import { readStorage, writeHome } from "./place.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.register.private */
const PRIVATE = "private";

const taggedError = Schema.TaggedError;

export class NoStorage extends taggedError<NoStorage, { readonly brand: unique symbol }>()(
  "NoStorage",
  { message: Schema.String },
) {}

/** @internal */
export const privateStorage = Effect.fn(function* privateStorage() {
  const repository = yield* readStorage().pipe(
    Effect.flatMap(Effect.fromOption),
    Effect.catchTag("NoSuchElementError", () =>
      NoStorage.make({
        message:
          "保存先のリポジトリが決まっていない。スキル cpe-claude-project-expander:prepare-storage で決める。",
      }),
    ),
  );
  const visibility = yield* run("gh", ["api", `repos/${repository}`, "--jq", ".visibility"]);
  if (Str.trim(visibility) !== PRIVATE) {
    return yield* NoStorage.make({ message: `${repository} は private ではない。` });
  }
  return repository;
});

/** @internal */
export const registerProject = Effect.fn(function* registerProject(self: string) {
  const repository = yield* privateStorage();
  yield* writeHome({ project: self, self, repository });
  return repository;
});
