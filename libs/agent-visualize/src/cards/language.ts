import { defineLanguage } from "@r_masseater/schema-dsl";
import type { checkDraft } from "@r_masseater/schema-dsl";
import { Array as Arr, Option, pipe } from "effect";

import { CardSchema, DeckSchema } from "#/cards-vocabulary/index.ts";
import type { Deck } from "#/cards-vocabulary/index.ts";

import { renderCards } from "./html.ts";

type Violation = ReturnType<Parameters<typeof checkDraft>[0]["rules"][number]["check"]>[number];

const sharedIds = ({ cards }: Deck): readonly Violation[] =>
  pipe(
    cards,
    Arr.map((current, index) =>
      pipe(
        cards,
        Arr.take(index),
        Arr.findFirst((other) => other.id === current.id),
        Option.map(() => ({
          path: ["cards", index, "id"],
          message: `id "${current.id}" is used twice`,
        })),
      ),
    ),
    Arr.getSomes,
  );

/** @hime5 agent-visualize.cards.language.cards */
export const cardsLanguage = defineLanguage<Deck>({
  name: "cards",
  from: "@r_masseater/agent-visualize/cards",
  nodes: { deck: DeckSchema, card: CardSchema },
  roots: ["deck"],
  schema: DeckSchema,
  rules: [
    {
      name: "unique-card-id",
      describe: "Every card id is different within a deck.",
      check: sharedIds,
    },
  ],
  outputs: { html: renderCards },
});
