import { describe, expect, it } from "@effect/vitest";
import {
  Array as Arr,
  Duration,
  Effect,
  Fiber,
  Layer,
  Option,
  Ref,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { Headers, HttpClient, HttpClientResponse } from "effect/http";
import type { HttpClientRequest } from "effect/http";
import { TestClock } from "effect/testing";

import {
  embedText,
  guardText,
  parseGuardOutput,
  readVision,
  rerankDocuments,
  transcribeAudio,
  translateText,
} from "./sarashina.ts";

/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.status-ok */
const STATUS_OK = 200;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.status-forbidden */
const STATUS_FORBIDDEN = 403;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.status-rate-limited */
const STATUS_RATE_LIMITED = 429;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.head-index */
const HEAD_INDEX = 0;

/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.initial-count */
const INITIAL_COUNT = 0;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.sample-x */
const SAMPLE_X = 1;

/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.runner-up-index */
const RUNNER_UP_INDEX = 1;

/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.step */
const STEP = 1;

/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.sole-count */
const SOLE_COUNT = 1;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.sample-y */
const SAMPLE_Y = 2;

/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.retry-seconds */
const RETRY_SECONDS = 2;

/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.form-request */
const FORM_REQUEST = 2;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.sample-z */
const SAMPLE_Z = 3;

/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.succeeding-call */
const SUCCEEDING_CALL = 3;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.score-high */
const SCORE_HIGH = 0.99;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.score-low */
const SCORE_LOW = 0.91;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.duration-val */
const DURATION_VAL = 2.5;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.bias-threshold */
const BIAS_THRESHOLD = 0.3;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.sample-vec */
const SAMPLE_VEC: readonly number[] = [SAMPLE_X, SAMPLE_Y, SAMPLE_Z];
/** @hime5 sarashina-equipment.hooks.lib.sarashina.test.retry-wait */
const RETRY_WAIT = Duration.seconds(RETRY_SECONDS);

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const bodyTextOf = (request: HttpClientRequest.HttpClientRequest): string => {
  const { body } = request;
  if ("body" in body && body.body instanceof Uint8Array) {
    return new TextDecoder().decode(body.body);
  }
  return "";
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.sarashina-test.mock-response-spec */
interface MockResponseSpec {
  readonly request: HttpClientRequest.HttpClientRequest;
  readonly status: number;
  readonly payload: unknown;
  readonly headers?: Readonly<Record<string, string>>;
}

const jsonResponse = (
  spec: MockResponseSpec,
): Effect.Effect<HttpClientResponse.HttpClientResponse> =>
  encodeJson(spec.payload).pipe(
    Effect.orDie,
    Effect.map((json) => {
      const init = Option.match(Option.fromUndefinedOr(spec.headers), {
        onNone: (): ResponseInit => ({ status: spec.status }),
        onSome: (headers): ResponseInit => ({ status: spec.status, headers }),
      });
      return HttpClientResponse.fromWeb(spec.request, new Response(json, init));
    }),
  );

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.sarashina-test.seen-request */
interface SeenRequest {
  readonly url: string;
  readonly auth: Option.Option<string>;
  readonly body: string;
  readonly isForm: boolean;
}

const isFormBody = (request: HttpClientRequest.HttpClientRequest): boolean =>
  "formData" in request.body && request.body.formData instanceof FormData;

const routeChat = (
  request: HttpClientRequest.HttpClientRequest,
): Effect.Effect<HttpClientResponse.HttpClientResponse> => {
  if (request.pipe(bodyTextOf, Str.includes("sarashina3-guard"))) {
    return jsonResponse({
      request,
      status: STATUS_OK,
      payload: { choices: [{ message: { content: "安全" } }] },
    });
  }
  return jsonResponse({
    request,
    status: STATUS_OK,
    payload: { choices: [{ message: { content: "図表の読解結果" } }] },
  });
};

const routeRequest = (
  request: HttpClientRequest.HttpClientRequest,
): Effect.Effect<HttpClientResponse.HttpClientResponse> => {
  if (Str.endsWith("/v1/translate")(request.url)) {
    return jsonResponse({ request, status: STATUS_OK, payload: { translated_text: "結果" } });
  }
  if (Str.endsWith("/v1/embeddings")(request.url)) {
    return jsonResponse({
      request,
      status: STATUS_OK,
      payload: { data: [{ index: HEAD_INDEX, embedding: SAMPLE_VEC }] },
    });
  }
  if (Str.endsWith("/v1/rerank")(request.url)) {
    return jsonResponse({
      request,
      status: STATUS_OK,
      payload: {
        data: [
          {
            result: [
              { document_id: RUNNER_UP_INDEX, score: SCORE_HIGH },
              { document_id: HEAD_INDEX, score: SCORE_LOW },
            ],
          },
        ],
      },
    });
  }
  if (Str.endsWith("/v1/audio/transcriptions")(request.url)) {
    return jsonResponse({
      request,
      status: STATUS_OK,
      payload: { text: "書き起こし", language: "ja", duration: DURATION_VAL },
    });
  }
  return routeChat(request);
};

const makeRecordingHttp = (
  onRecord: (entry: SeenRequest) => void,
): Layer.Layer<HttpClient.HttpClient> =>
  Layer.succeed(
    HttpClient.HttpClient,
    HttpClient.make((request) => {
      onRecord({
        url: request.url,
        auth: Headers.get(request.headers, "authorization"),
        body: bodyTextOf(request),
        isForm: isFormBody(request),
      });
      return routeRequest(request);
    }),
  );

describe("parseGuardOutput", () => {
  it.effect("accepts 安全 and single/multiple 有害 categories", () =>
    Effect.gen(function* valid() {
      const safe = yield* parseGuardOutput("安全");
      const single = yield* parseGuardOutput("有害\nT8");
      const multi = yield* parseGuardOutput("有害\r\nT8, T9");

      expect(safe).toStrictEqual({ status: "safe" });
      expect(single).toStrictEqual({ status: "unsafe", categories: ["T8"] });
      expect(multi).toStrictEqual({ status: "unsafe", categories: ["T8", "T9"] });
    }),
  );

  it.effect("rejects empty or malformed guard responses", () =>
    Effect.gen(function* invalid() {
      const empty = yield* Effect.flip(parseGuardOutput("  "));
      const missingCat = yield* Effect.flip(parseGuardOutput("有害"));
      const badCat = yield* Effect.flip(parseGuardOutput("有害\nX9"));
      const unknown = yield* Effect.flip(parseGuardOutput("わからない"));

      expect(empty.kind).toBe("parse");
      expect(missingCat.kind).toBe("parse");
      expect(badCat.kind).toBe("parse");
      expect(unknown.kind).toBe("parse");
    }),
  );
});

const callTextEndpoints = Effect.fn(function* callTextEndpoints() {
  const options = { apiKey: Option.some("secret-key") };
  const ja = yield* translateText(options, {
    text: "Hello",
    source_lang: "en",
    target_lang: "ja",
    style: "plain",
  });
  const en = yield* translateText(options, {
    text: "こんにちは",
    source_lang: "ja",
    target_lang: "en",
    style: "polite",
  });
  const vec = yield* embedText(options, "doc", "RETRIEVAL_DOCUMENT");
  const ranked = yield* rerankDocuments(options, {
    query: "q",
    documents: ["a", "b"],
    task_type: "CUSTOMIZE",
    query_instruction: "優先",
  });
  return { ja, en, vec, ranked };
});

describe("sarashina text endpoints", () => {
  it.effect("sends style only for target_lang=ja and bearer token", () => {
    const seen: SeenRequest[] = [];
    const httpLayer = makeRecordingHttp((entry) => {
      seen.push(entry);
    });
    return Effect.gen(function* textEndpoints() {
      const res = yield* callTextEndpoints();
      const bodies = pipe(
        seen,
        Arr.map((entry) => entry.body),
      );
      const allAuthed = pipe(
        seen,
        Arr.every((entry) => Option.contains(entry.auth, "Bearer secret-key")),
      );

      expect(res.ja).toBe("結果");
      expect(res.en).toBe("結果");
      expect(res.vec).toStrictEqual(SAMPLE_VEC);
      expect(res.ranked).toStrictEqual([
        { documentId: RUNNER_UP_INDEX, score: SCORE_HIGH },
        { documentId: HEAD_INDEX, score: SCORE_LOW },
      ]);
      expect(allAuthed).toBe(true);
      expect(Option.exists(Arr.get(bodies, HEAD_INDEX), Str.includes('"style":"plain"'))).toBe(
        true,
      );
      expect(Option.exists(Arr.get(bodies, RUNNER_UP_INDEX), Str.includes("style"))).toBe(false);
    }).pipe(Effect.provide([httpLayer]));
  });
});

describe("sarashina media endpoints", () => {
  it.effect("calls vision, guard, and multipart ASR endpoints", () => {
    const seen: SeenRequest[] = [];
    const httpLayer = makeRecordingHttp((entry) => {
      seen.push(entry);
    });
    const options = { apiKey: Option.some("secret-key") };
    return Effect.gen(function* mediaEndpoints() {
      const vis = yield* readVision(options, {
        imageDataUrl: "data:image/png;base64,AA==",
        prompt: "説明して",
        effort: "low",
      });
      const verdict = yield* guardText(options, "普通の文章");
      const asr = yield* transcribeAudio(options, {
        wav: new Uint8Array(SAMPLE_VEC),
        keywords: ["Sarashina"],
        keywordReadings: ["サラシナ"],
        biasingThreshold: BIAS_THRESHOLD,
      });
      const formEntry = Option.getOrElse(Arr.get(seen, FORM_REQUEST), () => ({ isForm: false }));

      expect(vis).toBe("図表の読解結果");
      expect(verdict).toStrictEqual({ status: "safe" });
      expect(asr).toStrictEqual({ text: "書き起こし", language: "ja", duration: DURATION_VAL });
      expect(formEntry.isForm).toBe(true);
    }).pipe(Effect.provide([httpLayer]));
  });
});

describe("sarashina retry on 429", () => {
  it.effect("retries 429 using Retry-After via TestClock and succeeds", () => {
    let calls = INITIAL_COUNT;
    const http = HttpClient.make((request) => {
      calls += STEP;
      if (calls < SUCCEEDING_CALL) {
        return jsonResponse({
          request,
          status: STATUS_RATE_LIMITED,
          payload: { message: "rate limited" },
          headers: { "retry-after": String(RETRY_SECONDS) },
        });
      }
      return jsonResponse({ request, status: STATUS_OK, payload: { translated_text: "成功" } });
    });
    return Effect.gen(function* retry429() {
      const fiber = yield* Effect.forkChild(
        translateText(
          { apiKey: Option.some("k") },
          { text: "Hi", source_lang: "en", target_lang: "ja" },
        ),
      );
      yield* Effect.yieldNow;
      yield* TestClock.adjust(RETRY_WAIT);
      yield* Effect.yieldNow;
      yield* TestClock.adjust(RETRY_WAIT);
      const result = yield* Fiber.join(fiber);

      expect(result).toBe("成功");
      expect(calls).toBe(SUCCEEDING_CALL);
    }).pipe(Effect.provide([Layer.succeed(HttpClient.HttpClient, http)]));
  });
});

describe("sarashina non-retryable errors", () => {
  it.effect("does not retry 403 Forbidden and fails without apiKey", () => {
    const calls = Ref.makeUnsafe(INITIAL_COUNT);
    const http = HttpClient.make((request) =>
      Ref.update(calls, (prev) => prev + STEP).pipe(
        Effect.andThen(
          jsonResponse({ request, status: STATUS_FORBIDDEN, payload: { message: "Japan only" } }),
        ),
      ),
    );
    return Effect.gen(function* errors() {
      const forbidden = yield* Effect.flip(
        translateText(
          { apiKey: Option.some("k") },
          { text: "Hi", source_lang: "en", target_lang: "ja" },
        ),
      );
      const missing = yield* Effect.flip(
        translateText(
          { apiKey: Option.none() },
          { text: "Hi", source_lang: "en", target_lang: "ja" },
        ),
      );
      const count = yield* Ref.get(calls);

      expect(forbidden.kind).toBe("api");
      expect(forbidden.status).toStrictEqual(Option.some(STATUS_FORBIDDEN));
      expect(count).toBe(SOLE_COUNT);
      expect(missing.kind).toBe("config");
    }).pipe(Effect.provide([Layer.succeed(HttpClient.HttpClient, http)]));
  });
});
