import { Effect, Option, Schema, pipe } from "effect";

import { formatted } from "./layout.ts";

/** @hime5 agent-effect-plugins.json-file.indent */
const INDENT = 2;

type JsonFile<Value> = Readonly<{
  textOf: (value: Value) => Effect.Effect<string>;
  generatedIn: (text: string) => Option.Option<Value>;
}>;

const written = (text: string): string => `${formatted(text)}\n`;

export const jsonFile = <Value, Encoded>(schema: Schema.Codec<Value, Encoded>): JsonFile<Value> => {
  const json = Schema.fromJsonString(schema, { space: INDENT });
  const encode = Schema.encodeEffect(json);
  const encodeOption = Schema.encodeOption(json);
  const decode = Schema.decodeOption(json, { onExcessProperty: "error" });
  return {
    textOf: (value) => encode(value).pipe(Effect.orDie, Effect.map(written)),
    generatedIn: (text) =>
      pipe(
        decode(text),
        Option.filter((value) =>
          pipe(
            encodeOption(value),
            Option.exists((again) => written(again) === text),
          ),
        ),
      ),
  };
};
