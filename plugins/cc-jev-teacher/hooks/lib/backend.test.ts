import { describe, expect, it } from "@effect/vitest";
import { ConfigProvider, Effect } from "effect";
import type { Config } from "effect";

import { configBackend, stateFor } from "./backend.ts";
import type { JevBackend } from "./backend.ts";

const backendIn = (
  env: Readonly<Record<string, string>>,
  sessionId = "s1",
): Effect.Effect<JevBackend, Config.ConfigError> =>
  configBackend({ project: "app", hook: "stop", sessionId }).pipe(
    Effect.provideService(ConfigProvider.ConfigProvider, ConfigProvider.fromEnv({ env })),
  );

describe("configBackend", () => {
  it.effect("asks the default model on OpenRouter without training", () =>
    Effect.gen(function* defaults() {
      const backend = yield* backendIn({ OPENROUTER_API_KEY: "key" });

      expect(backend).toMatchObject({
        apiKey: "key",
        baseURL: "https://openrouter.ai/api",
        model: "respan/span-01-lite",
        extra: { provider: { data_collection: "deny" }, user: "local:app:stop", session_id: "s1" },
        textState: true,
      });
    }),
  );

  it.effect("prefers the plugin's options and leaves an empty session out", () =>
    Effect.gen(function* options() {
      const backend = yield* backendIn(
        {
          CLAUDE_PLUGIN_OPTION_OPENROUTER_MODEL: "typesafe/jev-1.13",
          OPENROUTER_MODEL: "respan/span-01",
          CC_JEV_TEACHER_ALLOW_TRAINING: "1",
        },
        "",
      );

      expect([backend.model, backend.extra, backend.textState]).toStrictEqual([
        "typesafe/jev-1.13",
        { provider: { data_collection: "allow" }, user: "local:app:stop" },
        false,
      ]);
    }),
  );

  it.effect("tells CI from a cloud session", () =>
    Effect.gen(function* places() {
      const inActions = yield* backendIn({ GITHUB_ACTIONS: "true", CLAUDE_CODE_REMOTE: "true" });
      const inCloud = yield* backendIn({ CLAUDE_CODE_REMOTE: "true" });

      expect([inActions.extra["user"], inCloud.extra["user"]]).toStrictEqual([
        "ci:app:stop",
        "cloud:app:stop",
      ]);
    }),
  );
});

describe("stateFor", () => {
  it.effect("turns the state into sections only for a text-state model", () =>
    Effect.gen(function* states() {
      const state = { goal: "fix", history: "[]" };
      const forText = yield* backendIn({});
      const forJson = yield* backendIn({ OPENROUTER_MODEL: "typesafe/jev-1.13" });

      expect([stateFor(forText, state), stateFor(forJson, state)]).toStrictEqual([
        "## goal\nfix\n\n## history\n[]",
        state,
      ]);
    }),
  );
});
