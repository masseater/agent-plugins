import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { localStore } from "@r_masseater/node-repo/local-state";
import {
  ConfigProvider,
  Effect,
  FileSystem,
  Layer,
  Path,
  Ref,
  Schema,
  String as Str,
} from "effect";
import { Digest } from "effect/crypto";
import { HttpClient, HttpClientResponse } from "effect/http";

import { indexWarmup } from "./index-warmup.ts";
import { readVectorsForRoot, upsertVector } from "./lib/index.ts";
import { promptContext } from "./prompt-context.ts";

/** @hime5 sarashina-equipment.hooks.context-hooks.test.status-ok */
const STATUS_OK = 200;
/** @hime5 sarashina-equipment.hooks.context-hooks.test.status-forbidden */
const STATUS_FORBIDDEN = 403;
/** @hime5 sarashina-equipment.hooks.context-hooks.test.head-index */
const HEAD_INDEX = 0;

/** @hime5 sarashina-equipment.hooks.context-hooks.test.off-axis */
const OFF_AXIS = 0;

/** @hime5 sarashina-equipment.hooks.context-hooks.test.initial-count */
const INITIAL_COUNT = 0;

/** @hime5 sarashina-equipment.hooks.context-hooks.test.absent-amount */
const ABSENT_AMOUNT = 0;
/** @hime5 sarashina-equipment.hooks.context-hooks.test.warmup-x */
const WARMUP_X = 1;

/** @hime5 sarashina-equipment.hooks.context-hooks.test.step */
const STEP = 1;

/** @hime5 sarashina-equipment.hooks.context-hooks.test.runner-up-index */
const RUNNER_UP_INDEX = 1;

/** @hime5 sarashina-equipment.hooks.context-hooks.test.on-axis */
const ON_AXIS = 1;

/** @hime5 sarashina-equipment.hooks.context-hooks.test.sole-count */
const SOLE_COUNT = 1;
/** @hime5 sarashina-equipment.hooks.context-hooks.test.warmup-y */
const WARMUP_Y = 2;
/** @hime5 sarashina-equipment.hooks.context-hooks.test.warmup-z */
const WARMUP_Z = 3;
/** @hime5 sarashina-equipment.hooks.context-hooks.test.score-top */
const SCORE_TOP = 0.99;
/** @hime5 sarashina-equipment.hooks.context-hooks.test.score-second */
const SCORE_SECOND = 0.9;
/** @hime5 sarashina-equipment.hooks.context-hooks.test.query-vec-a */
const QUERY_VEC_A = 0.9;
/** @hime5 sarashina-equipment.hooks.context-hooks.test.query-vec-b */
const QUERY_VEC_B = 0.1;
/** @hime5 sarashina-equipment.hooks.context-hooks.test.services */
const TEST_SERVICES = Layer.mergeAll(nodeServices, Digest.layerWebCrypto);

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const freshStore = (name: string): ReturnType<typeof localStore> =>
  Layer.unwrap(
    Effect.gen(function* make() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: `sarashina-ctx-${name}-` });
      return localStore({ in: dir, name });
    }).pipe(Effect.orDie),
  ).pipe(Layer.provide(nodeServices));

const withEnv = (env: Readonly<Record<string, string>>): Layer.Layer<never> =>
  ConfigProvider.layer(ConfigProvider.fromUnknown(env));

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.context-hooks-test.warmup-payload */
const warmupPayload = { data: [{ index: HEAD_INDEX, embedding: [WARMUP_X, WARMUP_Y, WARMUP_Z] }] };

const makeWarmupHttp = (calls: Ref.Ref<number>): Layer.Layer<HttpClient.HttpClient> =>
  Layer.succeed(
    HttpClient.HttpClient,
    HttpClient.make((request) => {
      const encode = Effect.orDie(encodeJson(warmupPayload));
      return Ref.update(calls, (prev) => prev + STEP).pipe(
        Effect.andThen(encode),
        Effect.map((json) =>
          HttpClientResponse.fromWeb(request, new Response(json, { status: STATUS_OK })),
        ),
      );
    }),
  );

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.context-hooks-test.prompt-ok-http */
const promptOkHttp = Layer.succeed(
  HttpClient.HttpClient,
  HttpClient.make((request) => {
    let payload: unknown = {
      data: [
        {
          result: [
            { document_id: RUNNER_UP_INDEX, score: SCORE_TOP },
            { document_id: HEAD_INDEX, score: SCORE_SECOND },
          ],
        },
      ],
    };
    if (Str.endsWith("/v1/embeddings")(request.url)) {
      payload = { data: [{ index: HEAD_INDEX, embedding: [QUERY_VEC_A, QUERY_VEC_B] }] };
    }
    return encodeJson(payload).pipe(
      Effect.orDie,
      Effect.map((json) =>
        HttpClientResponse.fromWeb(request, new Response(json, { status: STATUS_OK })),
      ),
    );
  }),
);

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.context-hooks-test.prompt-err-http */
const promptErrHttp = Layer.succeed(
  HttpClient.HttpClient,
  HttpClient.make((request) =>
    encodeJson({ message: "Japan only" }).pipe(
      Effect.orDie,
      Effect.map((json) =>
        HttpClientResponse.fromWeb(request, new Response(json, { status: STATUS_FORBIDDEN })),
      ),
    ),
  ),
);

const setupRepoWithVectors = Effect.fn(function* setupRepoWithVectors() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const repo = yield* fs.makeTempDirectoryScoped({ prefix: "sarashina-prompt-" });
  const pkgJson = yield* Effect.orDie(encodeJson({ name: "r" }));
  yield* fs.writeFileString(path.join(repo, "package.json"), pkgJson);
  yield* upsertVector({
    id: `${repo}:a`,
    root: repo,
    kind: "workspace",
    name: "alpha",
    directory: "packages/alpha",
    description: "Auth module",
    hash: "h1",
    vector: [ON_AXIS, OFF_AXIS],
  });
  yield* upsertVector({
    id: `${repo}:b`,
    root: repo,
    kind: "workspace",
    name: "beta",
    directory: "packages/beta",
    description: "Billing module",
    hash: "h2",
    vector: [OFF_AXIS, ON_AXIS],
  });
  return repo;
});

layer(TEST_SERVICES)("indexWarmup enabled", (it) => {
  it.effect("embeds missing workspace entries when enabled", () => {
    const calls = Ref.makeUnsafe(INITIAL_COUNT);
    return Effect.gen(function* enabledWarmup() {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const repo = yield* fs.makeTempDirectoryScoped({ prefix: "sarashina-repo-" });
      const pkg = yield* Effect.orDie(encodeJson({ name: "demo-app", description: "Sample app" }));
      yield* fs.writeFileString(path.join(repo, "package.json"), pkg);
      yield* indexWarmup.run({
        session_id: "sess-1",
        transcript_path: `${repo}/transcript.jsonl`,
        cwd: repo,
        hook_event_name: "SessionStart",
        source: "startup",
      });
      const rows = yield* readVectorsForRoot(repo);
      const count = yield* Ref.get(calls);

      expect(count).toBe(SOLE_COUNT);
      expect(rows).toHaveLength(SOLE_COUNT);
    }).pipe(
      Effect.provide([
        freshStore("warm-on"),
        makeWarmupHttp(calls),
        withEnv({ SARASHINA_API_KEY: "k", CLAUDE_PLUGIN_OPTION_ENABLE_CONTEXT_INJECT: "true" }),
      ]),
    );
  });
});

layer(TEST_SERVICES)("indexWarmup disabled", (it) => {
  it.effect("skips embedding when disabled", () => {
    const calls = Ref.makeUnsafe(INITIAL_COUNT);
    return Effect.gen(function* disabledWarmup() {
      yield* indexWarmup.run({
        session_id: "sess-1",
        transcript_path: "/repo/transcript.jsonl",
        cwd: "/repo",
        hook_event_name: "SessionStart",
        source: "startup",
      });
      const count = yield* Ref.get(calls);

      expect(count).toBe(ABSENT_AMOUNT);
    }).pipe(
      Effect.provide([
        freshStore("warm-off"),
        makeWarmupHttp(calls),
        withEnv({ SARASHINA_API_KEY: "k", CLAUDE_PLUGIN_OPTION_ENABLE_CONTEXT_INJECT: "false" }),
      ]),
    );
  });
});

layer(TEST_SERVICES)("promptContext hook", (it) => {
  it.effect("retrieves top vectors and reranks results", () =>
    Effect.gen(function* rankedPrompt() {
      const repo = yield* setupRepoWithVectors();
      const fired = yield* promptContext.run({
        session_id: "sess-1",
        transcript_path: `${repo}/transcript.jsonl`,
        cwd: repo,
        hook_event_name: "UserPromptSubmit",
        prompt: "Fix billing",
      });
      const firedJson = yield* Effect.orDie(encodeJson(fired));

      expect(firedJson).toContain("beta");
    }).pipe(
      Effect.provide([freshStore("prompt-ok"), promptOkHttp, withEnv({ SARASHINA_API_KEY: "k" })]),
    ),
  );

  it.effect("fails open on 403 Forbidden", () =>
    Effect.gen(function* forbiddenPrompt() {
      const repo = yield* setupRepoWithVectors();
      const failedOpen = yield* promptContext.run({
        session_id: "sess-1",
        transcript_path: `${repo}/transcript.jsonl`,
        cwd: repo,
        hook_event_name: "UserPromptSubmit",
        prompt: "Fix billing",
      });

      expect(failedOpen).toStrictEqual({});
    }).pipe(
      Effect.provide([
        freshStore("prompt-err"),
        promptErrHttp,
        withEnv({ SARASHINA_API_KEY: "k" }),
      ]),
    ),
  );
});
