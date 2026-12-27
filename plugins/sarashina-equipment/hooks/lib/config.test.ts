import { describe, expect, it } from "@effect/vitest";
import type { Config } from "effect";
import { ConfigProvider, Effect, Option } from "effect";

import { loadConfig } from "./config.ts";
import type { EquipmentConfig } from "./config.ts";

const loadWith = (
  env: Readonly<Record<string, string>>,
): Effect.Effect<EquipmentConfig, Config.ConfigError> =>
  loadConfig().pipe(
    Effect.provideService(ConfigProvider.ConfigProvider, ConfigProvider.fromUnknown(env)),
  );

describe("loadConfig defaults and precedence", () => {
  it.effect("returns defaults when no config or env is set", () =>
    Effect.gen(function* defaults() {
      const cfg = yield* loadWith({});

      expect(Option.isNone(cfg.apiKey)).toBe(true);
      expect(cfg.enableDisplayTranslate).toBe(false);
      expect(cfg.translateStyle).toBe("plain");
      expect(cfg.enableContextInject).toBe(true);
      expect(cfg.enableSearchRerank).toBe(true);
      expect(cfg.enablePublishGuard).toBe(true);
    }),
  );

  it.effect("prefers CLAUDE_PLUGIN_OPTION_SARASHINA_API_KEY over SARASHINA_API_KEY", () =>
    Effect.gen(function* precedence() {
      const fromOption = yield* loadWith({
        CLAUDE_PLUGIN_OPTION_SARASHINA_API_KEY: "opt-key",
        SARASHINA_API_KEY: "env-key",
      });
      const fromEnv = yield* loadWith({
        CLAUDE_PLUGIN_OPTION_SARASHINA_API_KEY: "   ",
        SARASHINA_API_KEY: "env-key",
      });

      expect(fromOption.apiKey).toStrictEqual(Option.some("opt-key"));
      expect(fromEnv.apiKey).toStrictEqual(Option.some("env-key"));
    }),
  );
});

describe("loadConfig toggles and styles", () => {
  it.effect("parses boolean toggles and valid translate_style options", () =>
    Effect.gen(function* toggles() {
      const cfg = yield* loadWith({
        CLAUDE_PLUGIN_OPTION_ENABLE_DISPLAY_TRANSLATE: "true",
        CLAUDE_PLUGIN_OPTION_ENABLE_CONTEXT_INJECT: "false",
        CLAUDE_PLUGIN_OPTION_ENABLE_SEARCH_RERANK: "0",
        CLAUDE_PLUGIN_OPTION_ENABLE_PUBLISH_GUARD: "1",
        CLAUDE_PLUGIN_OPTION_TRANSLATE_STYLE: "polite",
      });

      expect(cfg.enableDisplayTranslate).toBe(true);
      expect(cfg.enableContextInject).toBe(false);
      expect(cfg.enableSearchRerank).toBe(false);
      expect(cfg.enablePublishGuard).toBe(true);
      expect(cfg.translateStyle).toBe("polite");
    }),
  );

  it.effect("falls back to plain for invalid translate_style", () =>
    Effect.gen(function* invalidStyle() {
      const cfg = yield* loadWith({
        CLAUDE_PLUGIN_OPTION_TRANSLATE_STYLE: "casual",
      });

      expect(cfg.translateStyle).toBe("plain");
    }),
  );
});
