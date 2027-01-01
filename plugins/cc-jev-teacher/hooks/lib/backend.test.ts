import { describe, expect, it } from "@effect/vitest";
import { ConfigProvider, Effect, Option, Record as Rec } from "effect";
import type { Config } from "effect";

import { configBackend } from "./backend.ts";
import type { JevBackend } from "./backend.ts";

/** @hime5 cc-jev-teacher.test.backend.credentials */
const CREDENTIALS = { CLOUDFLARE_ACCOUNT_ID: "account", CLOUDFLARE_API_TOKEN: "token" };

const backendIn = (
  env: Readonly<Record<string, string>>,
  sessionId = "s1",
): Effect.Effect<Option.Option<JevBackend>, Config.ConfigError> =>
  configBackend({ project: "app", hook: "stop", sessionId }).pipe(
    Effect.provideService(ConfigProvider.ConfigProvider, ConfigProvider.fromEnv({ env })),
  );

const metadataIn = (
  env: Readonly<Record<string, string>>,
): Effect.Effect<Option.Option<string>, Config.ConfigError> =>
  backendIn({ ...CREDENTIALS, ...env }).pipe(
    Effect.map(Option.flatMap((found) => Rec.get(found.headers, "cf-aig-metadata"))),
  );

describe("configBackend", () => {
  it.effect("asks Clef Flash through the default gateway", () =>
    Effect.gen(function* defaults() {
      const backend = yield* backendIn(CREDENTIALS);

      expect(backend).toStrictEqual(
        Option.some({
          url: "https://api.cloudflare.com/client/v4/accounts/account/ai/run/@cf/cloudflare/clef-flash",
          token: "token",
          model: "clef-flash",
          headers: {
            "cf-aig-gateway-id": "default",
            "cf-aig-metadata":
              '{"tool":"cc-jev-teacher","hook":"stop","project":"app","place":"local","session":"s1"}',
          },
        }),
      );
    }),
  );

  it.effect("prefers the plugin's options and leaves an empty session out", () =>
    Effect.gen(function* options() {
      const backend = yield* backendIn(
        {
          ...CREDENTIALS,
          CLAUDE_PLUGIN_OPTION_CLOUDFLARE_ACCOUNT_ID: "chosen",
          CLAUDE_PLUGIN_OPTION_CLOUDFLARE_API_TOKEN: "secret",
          CLAUDE_PLUGIN_OPTION_CLOUDFLARE_AI_GATEWAY: "judges",
        },
        "",
      );

      expect(backend).toMatchObject(
        Option.some({
          url: "https://api.cloudflare.com/client/v4/accounts/chosen/ai/run/@cf/cloudflare/clef-flash",
          token: "secret",
          headers: {
            "cf-aig-gateway-id": "judges",
            "cf-aig-metadata":
              '{"tool":"cc-jev-teacher","hook":"stop","project":"app","place":"local"}',
          },
        }),
      );
    }),
  );
});

describe("configBackend in an environment", () => {
  it.effect("has no backend until both the account and the token are set", () =>
    Effect.gen(function* missing() {
      const withoutToken = yield* backendIn({ CLOUDFLARE_ACCOUNT_ID: "account" });
      const withoutAccount = yield* backendIn({ CLOUDFLARE_API_TOKEN: "token" });

      expect([withoutToken, withoutAccount]).toStrictEqual([Option.none(), Option.none()]);
    }),
  );

  it.effect("tells CI from a cloud session", () =>
    Effect.gen(function* places() {
      const inActions = yield* metadataIn({ GITHUB_ACTIONS: "true", CLAUDE_CODE_REMOTE: "true" });
      const inCloud = yield* metadataIn({ CLAUDE_CODE_REMOTE: "true" });

      expect([inActions, inCloud]).toStrictEqual([
        Option.some(
          '{"tool":"cc-jev-teacher","hook":"stop","project":"app","place":"ci","session":"s1"}',
        ),
        Option.some(
          '{"tool":"cc-jev-teacher","hook":"stop","project":"app","place":"cloud","session":"s1"}',
        ),
      ]);
    }),
  );
});
