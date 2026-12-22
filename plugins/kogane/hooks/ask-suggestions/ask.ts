import { Array as Arr, Effect, Option } from "effect";

import { koganeServer } from "#hooks/server.ts";

import { suggestionsText } from "./suggestions-text.ts";

/** @hime5 kogane.hooks-ask-suggestions-ask.answer-limit */
const ANSWER_LIMIT = "3 seconds";

/** @internal */
export const ask = Effect.fn(function* ask(
  request: Readonly<{ directory: string; prompt: string }>,
) {
  const suggestions = yield* koganeServer.ask((client) => client.Suggest(request), {
    within: ANSWER_LIMIT,
  });
  return suggestions.pipe(Option.filter(Arr.isReadonlyArrayNonEmpty), Option.map(suggestionsText));
});
