import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { localStore } from "@r_masseater/node-repo/local-state";
import { ConfigProvider, Effect, FileSystem, Layer, Schema } from "effect";
import { Digest } from "effect/crypto";
import { HttpClient, HttpClientResponse } from "effect/http";

import { sessionStart } from "./session-start.ts";
import { translateDisplay } from "./translate-display.ts";

/** @hime5 sarashina-equipment.hooks.display-hooks.test.status-ok */
const STATUS_OK = 200;
/** @hime5 sarashina-equipment.hooks.display-hooks.test.head-index */
const HEAD_INDEX = 0;
/** @hime5 sarashina-equipment.hooks.display-hooks.test.services */
const TEST_SERVICES = Layer.mergeAll(nodeServices, Digest.layerWebCrypto);

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const freshStore = (name: string): ReturnType<typeof localStore> =>
  Layer.unwrap(
    Effect.gen(function* make() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: `sarashina-disp-${name}-` });
      return localStore({ in: dir, name });
    }).pipe(Effect.orDie),
  ).pipe(Layer.provide(nodeServices));

const withEnv = (env: Readonly<Record<string, string>>): Layer.Layer<never> =>
  ConfigProvider.layer(ConfigProvider.fromUnknown(env));

const jsonHttp = (payload: unknown): Layer.Layer<HttpClient.HttpClient> =>
  Layer.succeed(
    HttpClient.HttpClient,
    HttpClient.make((request) =>
      encodeJson(payload).pipe(
        Effect.orDie,
        Effect.map((json) =>
          HttpClientResponse.fromWeb(request, new Response(json, { status: STATUS_OK })),
        ),
      ),
    ),
  );

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.display-hooks-test.session-input */
const sessionInput = {
  session_id: "sess-1",
  transcript_path: "/repo/transcript.jsonl",
  cwd: "/repo",
  hook_event_name: "SessionStart" as const,
  source: "startup" as const,
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.display-hooks-test.display-event */
interface DisplayEvent {
  readonly session_id: string;
  readonly transcript_path: string;
  readonly cwd: string;
  readonly hook_event_name: "MessageDisplay";
  readonly message_id: string;
  readonly turn_id: string;
  readonly index: number;
  readonly delta: string;
  readonly final: boolean;
}

const displayInput = (messageId: string): DisplayEvent => ({
  session_id: "sess-1",
  transcript_path: "/repo/transcript.jsonl",
  cwd: "/repo",
  hook_event_name: "MessageDisplay",
  message_id: messageId,
  turn_id: "turn-1",
  index: HEAD_INDEX,
  delta: "Test passed.\n",
  final: true,
});

layer(TEST_SERVICES)("sessionStart hook", (it) => {
  it.effect("injects reminder when display mode is on and API key exists", () =>
    Effect.gen(function* onCase() {
      const fired = yield* sessionStart.run(sessionInput);
      const firedJson = yield* Effect.orDie(encodeJson(fired));

      expect(firedJson).toContain("sarashina-equipment");
    }).pipe(
      Effect.provide([
        freshStore("ss-on"),
        withEnv({ SARASHINA_API_KEY: "k", CLAUDE_PLUGIN_OPTION_ENABLE_DISPLAY_TRANSLATE: "true" }),
      ]),
    ),
  );

  it.effect("skips when display mode is off", () =>
    Effect.gen(function* offCase() {
      const result = yield* sessionStart.run(sessionInput);

      expect(result).toStrictEqual({});
    }).pipe(
      Effect.provide([
        freshStore("ss-off"),
        withEnv({ SARASHINA_API_KEY: "k", CLAUDE_PLUGIN_OPTION_ENABLE_DISPLAY_TRANSLATE: "false" }),
      ]),
    ),
  );

  it.effect("skips when API key is missing", () =>
    Effect.gen(function* noKeyCase() {
      const result = yield* sessionStart.run(sessionInput);

      expect(result).toStrictEqual({});
    }).pipe(
      Effect.provide([
        freshStore("ss-nokey"),
        withEnv({ CLAUDE_PLUGIN_OPTION_ENABLE_DISPLAY_TRANSLATE: "true" }),
      ]),
    ),
  );
});

layer(TEST_SERVICES)("translateDisplay hook", (it) => {
  it.effect("translates message deltas when enabled", () =>
    Effect.gen(function* activeCase() {
      const shown = yield* translateDisplay.run(displayInput("m1"));
      const shownJson = yield* Effect.orDie(encodeJson(shown));

      expect(shownJson).toContain("テスト完了。");
    }).pipe(
      Effect.provide([
        freshStore("disp-on"),
        jsonHttp({ translated_text: "テスト完了。" }),
        withEnv({ SARASHINA_API_KEY: "k", CLAUDE_PLUGIN_OPTION_ENABLE_DISPLAY_TRANSLATE: "true" }),
      ]),
    ),
  );

  it.effect("skips message deltas when disabled", () =>
    Effect.gen(function* offCase() {
      const skipped = yield* translateDisplay.run(displayInput("m2"));

      expect(skipped).toStrictEqual({});
    }).pipe(
      Effect.provide([
        freshStore("disp-off"),
        jsonHttp({ translated_text: "テスト完了。" }),
        withEnv({ SARASHINA_API_KEY: "k", CLAUDE_PLUGIN_OPTION_ENABLE_DISPLAY_TRANSLATE: "false" }),
      ]),
    ),
  );
});
