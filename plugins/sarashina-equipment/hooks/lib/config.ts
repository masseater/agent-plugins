import { Config, Effect, Option, String as Str } from "effect";

import { TranslateStyleSchema } from "./schema.ts";
import type { TranslateStyle } from "./schema.ts";

/** @hime5 sarashina-equipment.hooks.lib.config.equipment-config */
export interface EquipmentConfig {
  readonly apiKey: Option.Option<string>;
  readonly enableDisplayTranslate: boolean;
  readonly translateStyle: TranslateStyle;
  readonly enableContextInject: boolean;
  readonly enableSearchRerank: boolean;
  readonly enablePublishGuard: boolean;
}

/** @hime5 sarashina-equipment.hooks.lib.config.true-values */
const TRUE_VALUES: ReadonlySet<string> = new Set(["true", "1"]);
/** @hime5 sarashina-equipment.hooks.lib.config.false-values */
const FALSE_VALUES: ReadonlySet<string> = new Set(["false", "0"]);

const trimNonEmpty = (text: string): Option.Option<string> => {
  const trimmed = Str.trim(text);
  if (Str.isNonEmpty(trimmed)) {
    return Option.some(trimmed);
  }
  return Option.none();
};

const nonEmptyOpt = (name: string): Config.Config<Option.Option<string>> =>
  Config.option(Config.String(name)).pipe(Config.map(Option.flatMap(trimNonEmpty)));

const parseBoolean = (raw: string, fallback: boolean): boolean => {
  const normalized = Str.toLowerCase(Str.trim(raw));
  if (TRUE_VALUES.has(normalized)) {
    return true;
  }
  if (FALSE_VALUES.has(normalized)) {
    return false;
  }
  return fallback;
};

const flagOption = (name: string, fallback: boolean): Config.Config<boolean> =>
  Config.option(Config.String(name)).pipe(
    Config.map(
      Option.match({
        onNone: () => fallback,
        onSome: (raw) => parseBoolean(raw, fallback),
      }),
    ),
  );

const styleOption: Config.Config<TranslateStyle> = Config.option(
  Config.Literals(["auto", "plain", "polite"], "CLAUDE_PLUGIN_OPTION_TRANSLATE_STYLE"),
).pipe(
  Config.orElse(() => Config.succeed(Option.none<TranslateStyle>())),
  Config.map(Option.getOrElse((): TranslateStyle => TranslateStyleSchema.enums.plain)),
);

/** @internal */
export const loadConfig = Effect.fn(function* loadConfig() {
  const optionKey = yield* nonEmptyOpt("CLAUDE_PLUGIN_OPTION_SARASHINA_API_KEY");
  const envKey = yield* nonEmptyOpt("SARASHINA_API_KEY");
  const config: EquipmentConfig = {
    apiKey: Option.orElse(optionKey, () => envKey),
    enableDisplayTranslate: yield* flagOption(
      "CLAUDE_PLUGIN_OPTION_ENABLE_DISPLAY_TRANSLATE",
      false,
    ),
    translateStyle: yield* styleOption,
    enableContextInject: yield* flagOption("CLAUDE_PLUGIN_OPTION_ENABLE_CONTEXT_INJECT", true),
    enableSearchRerank: yield* flagOption("CLAUDE_PLUGIN_OPTION_ENABLE_SEARCH_RERANK", true),
    enablePublishGuard: yield* flagOption("CLAUDE_PLUGIN_OPTION_ENABLE_PUBLISH_GUARD", true),
  };
  return config;
});
