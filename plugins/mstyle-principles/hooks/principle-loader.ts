import { addContext, defineHook, runHook } from "@r_masseater/agent-effect-plugins";
import { Array as Arr, Effect, pipe } from "effect";

import {
  directoriesAbove,
  filePathOf,
  instruction,
  isPrinciple,
  principlesOf,
  readPrinciples,
  recordPrinciple,
} from "./lib/index.ts";
import type { Reader, ToolUse } from "./lib/index.ts";

/** @hime5 mstyle-principles.hooks.principle-loader.read-tool */
const READ_TOOL = "Read";

const unreadPrinciples = Effect.fn(function* unreadPrinciples(
  input: ToolUse & Reader & Readonly<{ tool_name: string }>,
) {
  const filePath = filePathOf(input);
  if (input.tool_name === READ_TOOL && isPrinciple(filePath)) {
    yield* recordPrinciple(input, filePath);
  }
  const directories = yield* directoriesAbove(filePath);
  const principles = principlesOf(filePath, directories);
  if (!Arr.isReadonlyArrayNonEmpty(principles)) {
    return [];
  }
  const read = yield* readPrinciples(input);
  return pipe(
    principles,
    Arr.filter((principle) => !Arr.contains(read, principle)),
  );
});

/**
 * @hime5 mstyle-principles.hooks.principle-loader.principle-loader
 * @internal
 */
export const principleLoader = defineHook({
  entry: import.meta.url,
  on: { PostToolUse: { tools: ["Read", "Write", "Edit", "NotebookEdit"] } },
  run: (input) =>
    Effect.gen(function* loading() {
      const unread = yield* unreadPrinciples(input);
      if (!Arr.isReadonlyArrayNonEmpty(unread)) {
        return {};
      }
      return addContext("PostToolUse", instruction(unread));
    }),
});

if (import.meta.main) {
  runHook(principleLoader, "mstyle-principles");
}
