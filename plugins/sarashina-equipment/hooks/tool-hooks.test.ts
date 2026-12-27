import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { localStore } from "@r_masseater/node-repo/local-state";
import { ConfigProvider, Effect, FileSystem, Layer, Schema } from "effect";
import { Digest } from "effect/crypto";
import { HttpClient, HttpClientResponse } from "effect/http";

import { setDisplayOn, wasIssued } from "./lib/index.ts";
import { recordToolInput } from "./record-tool-input.ts";
import { translateToolInput } from "./translate-tool-input.ts";

/** @hime5 sarashina-equipment.hooks.tool-hooks.test.status-ok */
const STATUS_OK = 200;
/** @hime5 sarashina-equipment.hooks.tool-hooks.test.services */
const TEST_SERVICES = Layer.mergeAll(nodeServices, Digest.layerWebCrypto);

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const freshStore = (name: string): ReturnType<typeof localStore> =>
  Layer.unwrap(
    Effect.gen(function* make() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: `sarashina-tool-${name}-` });
      return localStore({ in: dir, name });
    }).pipe(Effect.orDie),
  ).pipe(Layer.provide(nodeServices));

const withEnv = (env: Readonly<Record<string, string>>): Layer.Layer<never> =>
  ConfigProvider.layer(ConfigProvider.fromUnknown(env));

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.tool-hooks-test.translate-http */
const translateHttp = Layer.succeed(
  HttpClient.HttpClient,
  HttpClient.make((request) =>
    encodeJson({ translated_text: "続行しますか？" }).pipe(
      Effect.orDie,
      Effect.map((json) =>
        HttpClientResponse.fromWeb(request, new Response(json, { status: STATUS_OK })),
      ),
    ),
  ),
);

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.tool-hooks-test.pre-input */
const preInput: Parameters<typeof translateToolInput.run>[0] = {
  session_id: "sess-1",
  transcript_path: "/repo/transcript.jsonl",
  cwd: "/repo",
  hook_event_name: "PreToolUse",
  tool_name: "AskUserQuestion",
  tool_use_id: "t1",
  tool_input: {
    questions: [
      {
        question: "Continue?",
        header: "Confirm",
        multiSelect: false,
        options: [
          { label: "Yes", description: "Proceed" },
          { label: "No", description: "Cancel" },
        ],
      },
    ],
  },
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.tool-hooks-test.post-input */
const postInput: Parameters<typeof recordToolInput.run>[0] = {
  session_id: "sess-1",
  transcript_path: "/repo/transcript.jsonl",
  cwd: "/repo",
  hook_event_name: "PostToolUse",
  tool_name: "AskUserQuestion",
  tool_use_id: "t1",
  tool_input: {
    questions: [
      {
        question: "続行しますか？",
        header: "Confirm",
        multiSelect: false,
        options: [
          { label: "続行しますか？", description: "続行しますか？" },
          { label: "続行しますか？", description: "続行しますか？" },
        ],
      },
    ],
  },
  tool_response: { questions: [], answers: {} },
};

layer(TEST_SERVICES)("tool input translation hooks", (it) => {
  it.effect("translates AskUserQuestion and records issued input", () =>
    Effect.gen(function* testToolTranslate() {
      yield* setDisplayOn("sess-1", true);
      const pre = yield* translateToolInput.run(preInput);
      const preJson = yield* Effect.orDie(encodeJson(pre));
      const issued = yield* wasIssued("sess-1", [
        "続行しますか？",
        "続行しますか？",
        "続行しますか？",
        "続行しますか？",
        "続行しますか？",
      ]);
      yield* recordToolInput.run(postInput);

      expect(preJson).toContain("続行しますか？");
      expect(issued).toBe(true);
    }).pipe(
      Effect.provide([freshStore("tool"), translateHttp, withEnv({ SARASHINA_API_KEY: "k" })]),
    ),
  );
});
