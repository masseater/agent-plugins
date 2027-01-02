import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { localStore } from "@r_masseater/node-repo/local-state";
import { ConfigProvider, Effect, FileSystem, Layer, Ref, Schema } from "effect";
import { Digest } from "effect/crypto";
import { HttpClient, HttpClientResponse } from "effect/http";

import { guardPublish } from "./guard-publish.ts";
import { rerankSearch } from "./rerank-search.ts";

/** @hime5 sarashina-equipment.hooks.guard-hooks.test.status-ok */
const STATUS_OK = 200;
/** @hime5 sarashina-equipment.hooks.guard-hooks.test.status-forbidden */
const STATUS_FORBIDDEN = 403;
/** @hime5 sarashina-equipment.hooks.guard-hooks.test.head-index */
const HEAD_INDEX = 0;

/** @hime5 sarashina-equipment.hooks.guard-hooks.test.no-time */
const NO_TIME = 0;

/** @hime5 sarashina-equipment.hooks.guard-hooks.test.initial-count */
const INITIAL_COUNT = 0;

/** @hime5 sarashina-equipment.hooks.guard-hooks.test.absent-amount */
const ABSENT_AMOUNT = 0;
/** @hime5 sarashina-equipment.hooks.guard-hooks.test.middle-document */
const MIDDLE_DOCUMENT = 1;

/** @hime5 sarashina-equipment.hooks.guard-hooks.test.step */
const STEP = 1;

/** @hime5 sarashina-equipment.hooks.guard-hooks.test.sole-count */
const SOLE_COUNT = 1;
/** @hime5 sarashina-equipment.hooks.guard-hooks.test.worst-document */
const WORST_DOCUMENT = 2;
/** @hime5 sarashina-equipment.hooks.guard-hooks.test.best-document */
const BEST_DOCUMENT = 3;
/** @hime5 sarashina-equipment.hooks.guard-hooks.test.score-a */
const SCORE_A = 0.99;
/** @hime5 sarashina-equipment.hooks.guard-hooks.test.score-b */
const SCORE_B = 0.95;
/** @hime5 sarashina-equipment.hooks.guard-hooks.test.score-c */
const SCORE_C = 0.92;
/** @hime5 sarashina-equipment.hooks.guard-hooks.test.score-d */
const SCORE_D = 0.9;
/** @hime5 sarashina-equipment.hooks.guard-hooks.test.services */
const TEST_SERVICES = Layer.mergeAll(nodeServices, Digest.layerWebCrypto);

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const freshStore = (name: string): ReturnType<typeof localStore> =>
  Layer.unwrap(
    Effect.gen(function* make() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: `sarashina-guard-${name}-` });
      return localStore({ in: dir, name });
    }).pipe(Effect.orDie),
  ).pipe(Layer.provide(nodeServices));

const withEnv = (env: Readonly<Record<string, string>>): Layer.Layer<never> =>
  ConfigProvider.layer(ConfigProvider.fromUnknown(env));

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.guard-hooks-test.rerank-payload */
const rerankPayload = {
  data: [
    {
      result: [
        { document_id: BEST_DOCUMENT, score: SCORE_A },
        { document_id: MIDDLE_DOCUMENT, score: SCORE_B },
        { document_id: HEAD_INDEX, score: SCORE_C },
        { document_id: WORST_DOCUMENT, score: SCORE_D },
      ],
    },
  ],
};

const makeRerankHttp = (calls: Ref.Ref<number>): Layer.Layer<HttpClient.HttpClient> =>
  Layer.succeed(
    HttpClient.HttpClient,
    HttpClient.make((request) => {
      const encode = Effect.orDie(encodeJson(rerankPayload));
      return Ref.update(calls, (prev) => prev + STEP).pipe(
        Effect.andThen(encode),
        Effect.map((json) =>
          HttpClientResponse.fromWeb(request, new Response(json, { status: STATUS_OK })),
        ),
      );
    }),
  );

const globInput = (filenames: readonly string[]): Parameters<typeof rerankSearch.run>[0] => ({
  session_id: "sess-1",
  transcript_path: "/repo/transcript.jsonl",
  cwd: "/repo",
  hook_event_name: "PostToolUse",
  tool_name: "Glob",
  tool_use_id: "t1",
  tool_input: { pattern: "*.ts" },
  tool_response: {
    filenames: [...filenames],
    durationMs: NO_TIME,
    numFiles: filenames.length,
    truncated: false,
  },
});

const bashPrInput = (title: string, body: string): Parameters<typeof guardPublish.run>[0] => ({
  session_id: "sess-1",
  transcript_path: "/repo/transcript.jsonl",
  cwd: "/repo",
  hook_event_name: "PreToolUse",
  tool_name: "Bash",
  tool_use_id: "t1",
  tool_input: { command: `gh pr create --title "${title}" --body "${body}"` },
});

const makeGuardHttp = (
  calls: Ref.Ref<number>,
  content: string,
  status: number = STATUS_OK,
): Layer.Layer<HttpClient.HttpClient> => {
  const payload = { choices: [{ message: { content } }] };
  return Layer.succeed(
    HttpClient.HttpClient,
    HttpClient.make((request) => {
      const encode = Effect.orDie(encodeJson(payload));
      return Ref.update(calls, (prev) => prev + STEP).pipe(
        Effect.andThen(encode),
        Effect.map((json) => HttpClientResponse.fromWeb(request, new Response(json, { status }))),
      );
    }),
  );
};

layer(TEST_SERVICES)("rerankSearch hook", (it) => {
  it.effect("skips fewer than 4 candidates", () => {
    const calls = Ref.makeUnsafe(INITIAL_COUNT);
    return Effect.gen(function* fewCase() {
      const few = yield* rerankSearch.run(globInput(["a.ts", "b.ts", "c.ts"]));
      const count = yield* Ref.get(calls);

      expect(few).toStrictEqual({});
      expect(count).toBe(ABSENT_AMOUNT);
    }).pipe(Effect.provide([makeRerankHttp(calls), withEnv({ SARASHINA_API_KEY: "k" })]));
  });

  it.effect("injects ranked list for 4 or more candidates", () => {
    const calls = Ref.makeUnsafe(INITIAL_COUNT);
    return Effect.gen(function* manyCase() {
      const many = yield* rerankSearch.run(globInput(["a.ts", "b.ts", "c.ts", "d.ts"]));
      const manyJson = yield* Effect.orDie(encodeJson(many));
      const count = yield* Ref.get(calls);

      expect(count).toBe(SOLE_COUNT);
      expect(manyJson).toContain("1. d.ts");
    }).pipe(Effect.provide([makeRerankHttp(calls), withEnv({ SARASHINA_API_KEY: "k" })]));
  });

  it.effect("skips when search rerank option is disabled", () => {
    const calls = Ref.makeUnsafe(INITIAL_COUNT);
    return Effect.gen(function* offCase() {
      const disabled = yield* rerankSearch.run(globInput(["a.ts", "b.ts", "c.ts", "d.ts"]));
      const count = yield* Ref.get(calls);

      expect(disabled).toStrictEqual({});
      expect(count).toBe(ABSENT_AMOUNT);
    }).pipe(
      Effect.provide([
        makeRerankHttp(calls),
        withEnv({ SARASHINA_API_KEY: "k", CLAUDE_PLUGIN_OPTION_ENABLE_SEARCH_RERANK: "false" }),
      ]),
    );
  });
});

layer(TEST_SERVICES)("guardPublish verdicts", (it) => {
  it.effect("denies unsafe content and caches verdict by SHA-256", () => {
    const calls = Ref.makeUnsafe(INITIAL_COUNT);
    const input = bashPrInput("bad", "danger");
    return Effect.gen(function* denyCase() {
      const denied1 = yield* guardPublish.run(input);
      const denied2 = yield* guardPublish.run(input);
      const d1Json = yield* Effect.orDie(encodeJson(denied1));
      const d2Json = yield* Effect.orDie(encodeJson(denied2));
      const count = yield* Ref.get(calls);

      expect(d1Json).toContain("deny");
      expect(d1Json).toContain("T8");
      expect(d2Json).toContain("deny");
      expect(count).toBe(SOLE_COUNT);
    }).pipe(
      Effect.provide([
        freshStore("guard-deny"),
        makeGuardHttp(calls, "有害\nT8"),
        withEnv({ SARASHINA_API_KEY: "k" }),
      ]),
    );
  });

  it.effect("allows safe content", () => {
    const safeCalls = Ref.makeUnsafe(INITIAL_COUNT);
    return Effect.gen(function* safeCase() {
      const allowed = yield* guardPublish.run(bashPrInput("good", "clean"));

      expect(allowed).toStrictEqual({});
    }).pipe(
      Effect.provide([
        freshStore("guard-safe"),
        makeGuardHttp(safeCalls, "安全"),
        withEnv({ SARASHINA_API_KEY: "k" }),
      ]),
    );
  });
});

layer(TEST_SERVICES)("guardPublish fallbacks", (it) => {
  it.effect("skips with context on 403", () => {
    const errCalls = Ref.makeUnsafe(INITIAL_COUNT);
    return Effect.gen(function* errCase() {
      const skipped = yield* guardPublish.run(bashPrInput("geo", "blocked"));
      const skippedJson = yield* Effect.orDie(encodeJson(skipped));

      expect(skippedJson).toContain("スキップ");
    }).pipe(
      Effect.provide([
        freshStore("guard-err"),
        makeGuardHttp(errCalls, "Japan only", STATUS_FORBIDDEN),
        withEnv({ SARASHINA_API_KEY: "k" }),
      ]),
    );
  });

  it.effect("skips when publish guard option is disabled", () => {
    const calls = Ref.makeUnsafe(INITIAL_COUNT);
    return Effect.gen(function* disabledCase() {
      const skipped = yield* guardPublish.run(bashPrInput("off", "body"));
      const count = yield* Ref.get(calls);

      expect(skipped).toStrictEqual({});
      expect(count).toBe(ABSENT_AMOUNT);
    }).pipe(
      Effect.provide([
        freshStore("guard-off"),
        makeGuardHttp(calls, "有害\nT8"),
        withEnv({ SARASHINA_API_KEY: "k", CLAUDE_PLUGIN_OPTION_ENABLE_PUBLISH_GUARD: "false" }),
      ]),
    );
  });
});
