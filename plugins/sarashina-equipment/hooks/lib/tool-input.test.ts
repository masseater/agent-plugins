import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect, pipe } from "effect";

import {
  extractFieldTexts,
  replaceFieldTexts,
  translateToolFields,
  translatedPathsFor,
} from "./tool-input.ts";

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.tool-input-test.sample-ask-input */
const sampleAskInput = {
  questions: [
    {
      question: "Continue?",
      options: [
        { label: "Yes", description: "Proceed now" },
        { label: "No", description: "Stop here" },
      ],
    },
  ],
};

describe("tool-input", () => {
  it("extracts and replaces nested AskUserQuestion fields", () => {
    const paths = translatedPathsFor("AskUserQuestion");
    const extracted = extractFieldTexts(sampleAskInput, paths);
    const tagged = pipe(
      extracted,
      Arr.map((item) => `JA:${item}`),
    );
    const replaced = replaceFieldTexts(sampleAskInput, paths, tagged);

    expect(extracted).toStrictEqual(["Continue?", "Yes", "No", "Proceed now", "Stop here"]);
    expect(replaced).toStrictEqual({
      questions: [
        {
          question: "JA:Continue?",
          options: [
            { label: "JA:Yes", description: "JA:Proceed now" },
            { label: "JA:No", description: "JA:Stop here" },
          ],
        },
      ],
    });
  });

  it.effect("translates hearthbot post_message text and reports changed", () =>
    Effect.gen(function* hearthbot() {
      const paths = translatedPathsFor("mcp__hearthbot__post_message");
      const out = yield* translateToolFields({ channel: "c1", text: "Done." }, paths, (text) =>
        Effect.succeed(`完了(${text})`),
      );

      expect(out.changed).toBe(true);
      expect(out.value).toStrictEqual({ channel: "c1", text: "完了(Done.)" });
    }),
  );

  it("returns empty paths for unsupported tools", () => {
    expect(translatedPathsFor("Read")).toStrictEqual([]);
  });
});
