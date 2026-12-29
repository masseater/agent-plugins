import { Config, Effect, Option, String as Str } from "effect";

export const filled = (name: string): Effect.Effect<Option.Option<string>> =>
  Config.String(name).pipe(
    Effect.map(Str.trim),
    Effect.option,
    Effect.map(Option.filter(Str.isNonEmpty)),
  );
