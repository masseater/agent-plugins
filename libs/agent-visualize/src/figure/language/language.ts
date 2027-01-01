import { defineLanguage, readDraft } from "@r_masseater/schema-dsl";
import { Effect, Record as Rec } from "effect";

import { FigureSchema, partSchemas } from "#/figure-vocabulary/index.ts";
import type { Figure } from "#/figure-vocabulary/index.ts";

import { RULES } from "./rules.ts";
import { toTypst } from "./typst.ts";

type DraftError = Effect.Error<ReturnType<typeof readDraft>>;

/** @hime5 agent-visualize.figure.language.definition */
export const figureLanguage = defineLanguage<Figure>({
  name: "figure",
  from: "@r_masseater/agent-visualize/figure",
  nodes: partSchemas,
  roots: Rec.keys(partSchemas),
  schema: FigureSchema,
  rules: RULES,
  outputs: { typ: toTypst },
});

/** @hime5 agent-visualize.figure.language.read */
export interface Read {
  readonly figure: Figure;
  readonly typst: string;
}

export const readFigure = (source: string, file: string): Effect.Effect<Read, DraftError> =>
  readDraft(figureLanguage, source, file).pipe(
    Effect.map((figure) => ({ figure, typst: toTypst(figure) })),
  );
