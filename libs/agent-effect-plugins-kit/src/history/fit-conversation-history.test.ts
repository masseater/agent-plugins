import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect, Option, Schema, String as Str, pipe } from "effect";

import { estimateTokens, fitHistory } from "./index.ts";

type Messages = Parameters<typeof fitHistory>[0];

/** @hime5 agent-effect-plugins-kit.test.fit-conversation-history.last-request */
const LAST_REQUEST = "Now delete the old release.";

/** @hime5 agent-effect-plugins-kit.test.fit-conversation-history.max-tokens */
const MAX_TOKENS = 1000;

/** @hime5 agent-effect-plugins-kit.test.fit-conversation-history.start */
const START = 0;

/** @hime5 agent-effect-plugins-kit.test.fit-conversation-history.long-messages */
const LONG_MESSAGES = 40;

/** @hime5 agent-effect-plugins-kit.test.fit-conversation-history.words */
const WORDS = 200;

/** @hime5 agent-effect-plugins-kit.test.fit-conversation-history.session */
const SESSION: Messages = [
  ...Arr.makeBy(LONG_MESSAGES, () => ({
    role: "user" as const,
    text: Str.repeat(WORDS)("word "),
    toolUses: [],
  })),
  { role: "user", text: LAST_REQUEST, toolUses: [] },
];

/** @hime5 agent-effect-plugins-kit.test.fit-conversation-history.json */
const Json = Schema.fromJsonString(Schema.Unknown);

const encodeJson = Schema.encodeUnknownEffect(Json);

/** @hime5 agent-effect-plugins-kit.test.fit-conversation-history.shorten */
type Shorten = (
  messages: Messages,
) => Effect.Effect<string, Effect.Error<ReturnType<typeof fitHistory>> | Schema.SchemaError>;

const isJson = (text: string): boolean => pipe(text, Schema.decodeOption(Json), Option.isSome);

/** @hime5 agent-effect-plugins-kit.test.fit-conversation-history.solutions */
const SHORTENED_SOLUTIONS: Readonly<Record<"correct" | "cutsTheText", Shorten>> = {
  correct: (messages) =>
    pipe(
      fitHistory(messages, { maxTokens: MAX_TOKENS, recent: 1 }),
      Effect.flatMap(({ history }) => encodeJson(history)),
    ),
  cutsTheText: (messages) => pipe(encodeJson(messages), Effect.map(Str.slice(START, MAX_TOKENS))),
};

describe("skill task: fit-conversation-history", () => {
  it.effect("the fitted history is JSON within the limit that keeps the last message", () =>
    Effect.gen(function* fitted() {
      const shortened = yield* SHORTENED_SOLUTIONS.correct(SESSION);

      expect(isJson(shortened)).toBe(true);
      expect(shortened).toContain(LAST_REQUEST);
      expect(estimateTokens(shortened)).toBeLessThanOrEqual(MAX_TOKENS);
    }),
  );

  it.effect("cutting the text breaks the JSON and drops the last message", () =>
    Effect.gen(function* cut() {
      const shortened = yield* SHORTENED_SOLUTIONS.cutsTheText(SESSION);

      expect(isJson(shortened)).toBe(false);
      expect(shortened).not.toContain(LAST_REQUEST);
    }),
  );
});
