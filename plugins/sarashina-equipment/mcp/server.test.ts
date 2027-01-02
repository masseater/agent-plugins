import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { localStore } from "@r_masseater/node-repo/local-state";
import {
  ConfigProvider,
  Effect,
  FileSystem,
  Layer,
  Path,
  Schema,
  Stream,
  String as Str,
} from "effect";
import { Digest } from "effect/crypto";
import { HttpClient, HttpClientResponse } from "effect/http";
import type { HttpClientRequest } from "effect/http";
import { ChildProcess } from "effect/process";

import {
  checkAuthOp,
  displayModeOp,
  guardCheckOp,
  rerankCandidatesOp,
  translateMarkdownOp,
} from "./ops-text.ts";
import { DisplayActionSchema, OutputFormatSchema } from "./tools.ts";

/** @hime5 sarashina-equipment.mcp-server-test.status-ok */
const STATUS_OK = 200;
/** @hime5 sarashina-equipment.mcp-server-test.status-unauthorized */
const STATUS_UNAUTHORIZED = 401;
/** @hime5 sarashina-equipment.mcp-server-test.status-forbidden */
const STATUS_FORBIDDEN = 403;
/** @hime5 sarashina-equipment.mcp-server-test.initial-count */
const INITIAL_COUNT = 0;
/** @hime5 sarashina-equipment.mcp-server-test.unit-amount */
const UNIT_AMOUNT = 1;
/** @hime5 sarashina-equipment.mcp-server-test.score-high */
const SCORE_HIGH = 0.99;
/** @hime5 sarashina-equipment.mcp-server-test.score-low */
const SCORE_LOW = 0.88;
/** @hime5 sarashina-equipment.mcp-server-test.services */
const TEST_SERVICES = Layer.mergeAll(nodeServices, Digest.layerWebCrypto);

/** @hime5 sarashina-equipment.mcp-server-test.initialize */
const INITIALIZE = {
  jsonrpc: "2.0",
  id: UNIT_AMOUNT,
  method: "initialize",
  params: {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "test", version: "1.0.0" },
  },
};

/** @hime5 sarashina-equipment.mcp-server-test.server-info */
const ServerInfoSchema = Schema.Struct({ name: Schema.String });
/** @hime5 sarashina-equipment.mcp-server-test.greeting */
const GreetingSchema = Schema.Struct({ result: Schema.Struct({ serverInfo: ServerInfoSchema }) });

const decodeGreeting = Schema.decodeEffect(Schema.fromJsonString(GreetingSchema));
const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const freshStore = (name: string): ReturnType<typeof localStore> =>
  Layer.unwrap(
    Effect.gen(function* make() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: `sarashina-mcp-${name}-` });
      return localStore({ in: dir, name });
    }).pipe(Effect.orDie),
  ).pipe(Layer.provide(nodeServices));

const withEnv = (env: Readonly<Record<string, string>>): Layer.Layer<never> =>
  ConfigProvider.layer(ConfigProvider.fromUnknown(env));

const jsonReply = (
  request: HttpClientRequest.HttpClientRequest,
  status: number,
  payload: unknown,
): Effect.Effect<HttpClientResponse.HttpClientResponse> =>
  encodeJson(payload).pipe(
    Effect.orDie,
    Effect.map((json) => HttpClientResponse.fromWeb(request, new Response(json, { status }))),
  );

const makeModelsHttp = (status: number): Layer.Layer<HttpClient.HttpClient> =>
  Layer.succeed(
    HttpClient.HttpClient,
    HttpClient.make((request) =>
      jsonReply(request, status, {
        data: [{ id: "sarashina3.2-translate" }, { id: "sarashina3-rerank" }],
      }),
    ),
  );

const modelsEnv = (
  status: number,
  env: Readonly<Record<string, string>>,
): Layer.Layer<HttpClient.HttpClient> => Layer.mergeAll(makeModelsHttp(status), withEnv(env));

const routeOpsRequest = (
  request: HttpClientRequest.HttpClientRequest,
): Effect.Effect<HttpClientResponse.HttpClientResponse> => {
  if (Str.endsWith("/v1/translate")(request.url)) {
    return jsonReply(request, STATUS_OK, { translated_text: "翻訳済みテキスト" });
  }
  if (Str.endsWith("/v1/rerank")(request.url)) {
    return jsonReply(request, STATUS_OK, {
      data: [
        {
          result: [
            { document_id: UNIT_AMOUNT, score: SCORE_HIGH },
            { document_id: INITIAL_COUNT, score: SCORE_LOW },
          ],
        },
      ],
    });
  }
  return jsonReply(request, STATUS_OK, {
    choices: [{ message: { content: "有害\nT8" } }],
  });
};

const makeOpsHttp = (): Layer.Layer<HttpClient.HttpClient> =>
  Layer.succeed(HttpClient.HttpClient, HttpClient.make(routeOpsRequest));

layer(TEST_SERVICES)("sarashina MCP server startup", (it) => {
  it.effect("starts under plain Node.js and introduces itself as sarashina", () =>
    Effect.gen(function* starts() {
      const path = yield* Path.Path;
      const request = yield* encodeJson(INITIALIZE).pipe(Effect.orDie);
      const server = yield* ChildProcess.make(
        process.execPath,
        [path.join(import.meta.dirname, "server.ts")],
        { stdin: Stream.make(new TextEncoder().encode(`${request}\n`)), extendEnv: true },
      );
      const line = yield* server.stdout.pipe(
        Stream.decodeText(),
        Stream.splitLines,
        Stream.runHead,
        Effect.flatMap(Effect.fromOption),
      );
      const greeting = yield* decodeGreeting(line);

      expect(greeting.result.serverInfo.name).toBe("sarashina");
    }),
  );
});

layer(TEST_SERVICES)("sarashina MCP check_auth", (it) => {
  it.effect("reports setup instructions when key is missing", () => {
    const envLayer = modelsEnv(STATUS_OK, {});
    return Effect.gen(function* missing() {
      const output = yield* checkAuthOp();

      expect(output).toContain("status: missing");
      expect(output).toContain("/plugin configure sarashina-equipment@masseater");
    }).pipe(Effect.provide([envLayer]));
  });

  it.effect("lists models on 200 and classifies 401/403 failures", () => {
    const okLayer = modelsEnv(STATUS_OK, { CLAUDE_PLUGIN_OPTION_SARASHINA_API_KEY: "valid" });
    const badLayer = modelsEnv(STATUS_UNAUTHORIZED, {
      CLAUDE_PLUGIN_OPTION_SARASHINA_API_KEY: "bad",
    });
    const geoLayer = modelsEnv(STATUS_FORBIDDEN, {
      CLAUDE_PLUGIN_OPTION_SARASHINA_API_KEY: "valid",
    });
    return Effect.gen(function* outcomes() {
      const ok = yield* checkAuthOp().pipe(Effect.provide([okLayer]));
      const unauth = yield* Effect.flip(checkAuthOp()).pipe(Effect.provide([badLayer]));
      const geo = yield* Effect.flip(checkAuthOp()).pipe(Effect.provide([geoLayer]));

      expect(ok).toContain("status: ok");
      expect(ok).toContain("sarashina3.2-translate");
      expect(unauth).toContain("401");
      expect(geo).toContain("403");
    });
  });
});

const writeTempMarkdown = Effect.fn(function* writeTempMarkdown(content: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const dir = yield* fs.makeTempDirectoryScoped({ prefix: "sarashina-mcp-ops-" });
  const mdPath = path.join(dir, "doc.md");
  yield* fs.writeFileString(mdPath, content);
  return mdPath;
});

layer(TEST_SERVICES)("sarashina MCP display_mode", (it) => {
  it.effect("toggles display mode and reports plugin option API key state", () => {
    const envLayer = Layer.mergeAll(
      freshStore("display"),
      withEnv({ CLAUDE_PLUGIN_OPTION_SARASHINA_API_KEY: "k" }),
    );
    return Effect.gen(function* toggle() {
      const onMsg = yield* displayModeOp({ session: "mcp-s1" });
      const statusMsg = yield* displayModeOp({
        session: "mcp-s1",
        action: DisplayActionSchema.enums.status,
      });
      const offMsg = yield* displayModeOp({
        session: "mcp-s1",
        action: DisplayActionSchema.enums.off,
      });

      expect(onMsg).toContain("有効化");
      expect(statusMsg).toContain("mode: on");
      expect(statusMsg).toContain("api_key: configured");
      expect(offMsg).toContain("無効化");
    }).pipe(Effect.provide([envLayer]));
  });
});

layer(TEST_SERVICES)("sarashina MCP text ops", (it) => {
  it.effect(
    "runs translate_markdown, rerank_candidates, and guard_check via plugin option key",
    () => {
      const envLayer = Layer.mergeAll(
        makeOpsHttp(),
        withEnv({ CLAUDE_PLUGIN_OPTION_SARASHINA_API_KEY: "k" }),
      );
      return Effect.gen(function* runOps() {
        const mdPath = yield* writeTempMarkdown("Hello world.\n");
        const translated = yield* translateMarkdownOp({ inputPath: mdPath });
        const ranked = yield* rerankCandidatesOp({
          query: "target",
          candidates: ["first", "second"],
          format: OutputFormatSchema.enums.markdown,
        });
        const guardErr = yield* Effect.flip(guardCheckOp({ text: "false medical claim" }));

        expect(translated).toBe("翻訳済みテキスト\n");
        expect(ranked).toContain("1. (0.9900) second");
        expect(guardErr).toContain("T8");
      }).pipe(Effect.provide([envLayer]));
    },
  );
});
