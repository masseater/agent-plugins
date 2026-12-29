import { Effect, Path } from "effect";
import { Command } from "effect/cli";

import { writeModTypes } from "./mod-types.ts";

/** @hime5 plugin-checks.mod-types-command.claude-code */
const CLAUDE_CODE = "node_modules/@anthropic-ai/claude-code";

const modTypes = Effect.fn(function* modTypes() {
  const path = yield* Path.Path;
  yield* writeModTypes(path.resolve("../.."), path.resolve(CLAUDE_CODE));
});

/**
 * @hime5 plugin-checks.mod-types-command.mod-types-command
 * @internal
 */
export const modTypesCommand = Command.make("mod-types", {}, modTypes);
