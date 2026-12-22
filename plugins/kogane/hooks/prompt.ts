import { addContext, defineHook, runHook } from "@r_masseater/agent-effect-plugins";
import { Effect, Option } from "effect";

import { ask } from "#hooks/ask-suggestions/index.ts";

/**
 * @hime5 kogane.hooks-prompt.prompt-hook
 * @internal
 */
export const promptHook = defineHook({
  entry: import.meta.url,
  on: { UserPromptSubmit: {} },
  run: (input) =>
    Effect.gen(function* suggest() {
      const text = yield* ask({ directory: input.cwd, prompt: input.prompt });
      return Option.match(text, {
        onNone: () => ({}),
        onSome: (found) => addContext("UserPromptSubmit", found),
      });
    }),
});

if (import.meta.main) {
  runHook(promptHook, "kogane");
}
