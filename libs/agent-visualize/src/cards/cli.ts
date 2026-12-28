import { readDraft } from "@r_masseater/schema-dsl";
import { Console, Effect, FileSystem } from "effect";
import { Argument, Command } from "effect/cli";

import { renderCards } from "./html.ts";
import { cardsLanguage } from "./language.ts";

/**
 * @hime5 agent-visualize.cards.cli.cards-command
 * @internal
 */
export const cards = Command.make(
  "cards",
  {
    file: Argument.String("file").pipe(Argument.withDescription("The draft of the cards")),
    out: Argument.String("out").pipe(Argument.withDescription("The HTML file to write")),
  },
  Effect.fn(function* writeCards({ file, out }) {
    const fileSystem = yield* FileSystem.FileSystem;
    const source = yield* fileSystem.readFileString(file);
    const deck = yield* readDraft(cardsLanguage, source, file);
    yield* fileSystem.writeFileString(out, renderCards(deck));
    yield* Console.log(out);
  }),
).pipe(Command.withDescription("Writes a page of cards that a person judges by swiping"));
