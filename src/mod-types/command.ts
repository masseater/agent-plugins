import { Effect, Path } from "effect";
import { Command } from "effect/cli";

import { writeModTypes } from "./mod-types.ts";

const modTypes = Effect.fn(function* modTypes() {
  const path = yield* Path.Path;
  yield* writeModTypes(path.resolve("."));
});

/**
 * @hime5 agent-plugins.mod-types-command.mod-types-command
 * @internal
 */
export const modTypesCommand = Command.make("mod-types", {}, modTypes);
