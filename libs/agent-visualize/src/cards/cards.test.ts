import { describe, expect, it } from "@effect/vitest";
import { checkDraft } from "@r_masseater/schema-dsl";
import { Array as Arr, Effect, Option, pipe } from "effect";

import { renderCards } from "./html.ts";
import { cardsLanguage } from "./language.ts";

const draftOf = (cards: string): string =>
  `import { deck, card } from "@r_masseater/agent-visualize/cards";\nexport default deck({ title: "t", cards: [${cards}] });\n`;

describe("cards", () => {
  it.effect("renders every card of a checked draft", () =>
    Effect.gen(function* rendersEveryCardOfACheckedDraft() {
      const source = draftOf('card({ id: "a", title: "<React>" })');
      const { value } = yield* checkDraft(cardsLanguage, source, "a.ts");
      const page = pipe(value, Option.map(renderCards));

      expect(Option.getOrElse(page, () => "")).toContain("<h2>&lt;React></h2>");
    }),
  );

  it.effect("reports an id that two cards share", () =>
    Effect.gen(function* reportsAnIdThatTwoCardsShare() {
      const twice = 'card({ id: "a", title: "x" }), card({ id: "a", title: "y" })';
      const { diagnostics } = yield* checkDraft(cardsLanguage, draftOf(twice), "a.ts");

      expect(
        pipe(
          diagnostics,
          Arr.map(({ code }) => code),
        ),
      ).toStrictEqual(["cards/unique-card-id"]);
    }),
  );

  it.effect("refuses a deck without cards", () =>
    Effect.gen(function* refusesADeckWithoutCards() {
      const { value } = yield* checkDraft(cardsLanguage, draftOf(""), "a.ts");

      expect(Option.isNone(value)).toBe(true);
    }),
  );
});
