import {
  Array as Arr,
  Clock,
  Duration,
  Effect,
  Number as Num,
  Option,
  Result,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { Headers, HttpBody, HttpClient, HttpClientRequest } from "effect/http";
import type { HttpClientResponse } from "effect/http";

import {
  AsrVerboseResponseSchema,
  ChatCompletionResponseSchema,
  EmbeddingRequestSchema,
  EmbeddingResponseSchema,
  ErrorBodySchema,
  GuardRequestSchema,
  LangSchema,
  ModelsResponseSchema,
  RERANK_TASK_TYPE,
  RerankRequestSchema,
  RerankResponseSchema,
  SARASHINA_BASE_URL,
  TranslateRequestSchema,
  TranslateResponseSchema,
  VisionRequestSchema,
  apiError,
  configError,
  parseError,
} from "./schema.ts";
import type {
  AsrVerboseResponse,
  EmbeddingTaskType,
  GuardVerdict,
  RerankItem,
  RerankRequest,
  SarashinaError,
  TranscribeParams,
  TranslateRequest,
  VisionParams,
} from "./schema.ts";
import { API_OUTCOME, recordApiCall } from "./telemetry.ts";
import type { ApiOutcome } from "./telemetry.ts";

/** @hime5 sarashina-equipment.hooks.lib.sarashina.max-retries */
const MAX_RATE_LIMIT_RETRIES = 2;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.default-retry-seconds */
const DEFAULT_RETRY_SECONDS = 5;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.http-ok-min */
const HTTP_OK_MIN = 200;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.http-ok-max */
const HTTP_OK_MAX = 299;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.http-forbidden */
const HTTP_FORBIDDEN = 403;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.http-rate-limited */
const HTTP_RATE_LIMITED = 429;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.empty-size */
const EMPTY_SIZE = 0;

/** @hime5 sarashina-equipment.hooks.lib.sarashina.start-offset */
const START_OFFSET = 0;

/** @hime5 sarashina-equipment.hooks.lib.sarashina.lower-bound */
const LOWER_BOUND = 0;

/** @hime5 sarashina-equipment.hooks.lib.sarashina.absent-amount */
const ABSENT_AMOUNT = 0;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.passed-count */
const PASSED_COUNT = 1;

/** @hime5 sarashina-equipment.hooks.lib.sarashina.sole-count */
const SOLE_COUNT = 1;

/** @hime5 sarashina-equipment.hooks.lib.sarashina.step */
const STEP = 1;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.min-category-length */
const MIN_CATEGORY_LENGTH = 2;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.default-timeout-seconds */
const DEFAULT_TIMEOUT_SECONDS = 30;
/** @hime5 sarashina-equipment.hooks.lib.sarashina.default-timeout */
const DEFAULT_TIMEOUT = Duration.seconds(DEFAULT_TIMEOUT_SECONDS);
/** @hime5 sarashina-equipment.hooks.lib.sarashina.safe-label */
const SAFE_LABEL = "安全";
/** @hime5 sarashina-equipment.hooks.lib.sarashina.unsafe-label */
const UNSAFE_LABEL = "有害";
/** @hime5 sarashina-equipment.hooks.lib.sarashina.newline */
const NEWLINE = "\n";
/** @hime5 sarashina-equipment.hooks.lib.sarashina.crlf */
const CRLF = "\r\n";
/** @hime5 sarashina-equipment.hooks.lib.sarashina.comma */
const COMMA = ",";
/** @hime5 sarashina-equipment.hooks.lib.sarashina.wav-mime */
const WAV_MIME = "audio/wav";
/** @hime5 sarashina-equipment.hooks.lib.sarashina.wav-filename */
const WAV_FILENAME = "audio.wav";
/** @hime5 sarashina-equipment.hooks.lib.sarashina.missing-key-message */
const MISSING_KEY_MESSAGE =
  "Sarashina API key is not configured. Set sarashina_api_key in plugin config or SARASHINA_API_KEY.";
/** @hime5 sarashina-equipment.hooks.lib.sarashina.translate-endpoint */
const TRANSLATE_ENDPOINT = "/v1/translate";
/** @hime5 sarashina-equipment.hooks.lib.sarashina.embeddings-endpoint */
const EMBEDDINGS_ENDPOINT = "/v1/embeddings";
/** @hime5 sarashina-equipment.hooks.lib.sarashina.rerank-endpoint */
const RERANK_ENDPOINT = "/v1/rerank";
/** @hime5 sarashina-equipment.hooks.lib.sarashina.chat-endpoint */
const CHAT_ENDPOINT = "/v1/chat/completions";
/** @hime5 sarashina-equipment.hooks.lib.sarashina.asr-endpoint */
const ASR_ENDPOINT = "/v1/audio/transcriptions";
/** @hime5 sarashina-equipment.hooks.lib.sarashina.models-endpoint */
const MODELS_ENDPOINT = "/v1/models";

const isOkStatus = Num.between({ minimum: HTTP_OK_MIN, maximum: HTTP_OK_MAX });
const decodeTranslate = Schema.decodeUnknownEffect(TranslateResponseSchema);
const decodeEmbedding = Schema.decodeUnknownEffect(EmbeddingResponseSchema);
const decodeRerank = Schema.decodeUnknownEffect(RerankResponseSchema);
const decodeChat = Schema.decodeUnknownEffect(ChatCompletionResponseSchema);
const decodeAsr = Schema.decodeUnknownEffect(AsrVerboseResponseSchema);
const decodeModels = Schema.decodeUnknownEffect(ModelsResponseSchema);
const encodeStringList = Schema.encodeEffect(Schema.fromJsonString(Schema.Array(Schema.String)));
const decodeErrorMessage = Schema.decodeUnknownOption(Schema.fromJsonString(ErrorBodySchema));

/** @hime5 sarashina-equipment.hooks.lib.sarashina.call-options */
export interface SarashinaCallOptions {
  readonly apiKey: Option.Option<string>;
  readonly timeout?: Duration.Duration;
}

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.sarashina.http-call-meta */
interface HttpCallMeta {
  readonly endpoint: string;
  readonly model: string;
  readonly timeout: Duration.Duration;
}

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.sarashina.response-error-input */
interface ResponseErrorInput {
  readonly meta: HttpCallMeta;
  readonly response: HttpClientResponse.HttpClientResponse;
  readonly rawBody: string;
}

const parseRetryAfter = (header: Option.Option<string>): Option.Option<number> =>
  header.pipe(
    Option.flatMap((raw) => {
      const value = Number(Str.trim(raw));
      if (Number.isFinite(value) && value > EMPTY_SIZE) {
        return Option.some(Math.ceil(value));
      }
      return Option.none();
    }),
  );

const outcomeOf = (status: number): ApiOutcome => {
  if (isOkStatus(status)) {
    return API_OUTCOME.ok;
  }
  if (status === HTTP_RATE_LIMITED) {
    return API_OUTCOME.rateLimited;
  }
  if (status === HTTP_FORBIDDEN) {
    return API_OUTCOME.forbidden;
  }
  return API_OUTCOME.error;
};

const fallbackErrorMessage = (rawBody: string, status: number): string => {
  if (Str.isNonEmpty(Str.trim(rawBody))) {
    return rawBody;
  }
  return `HTTP ${status}`;
};

const responseApiError = (input: ResponseErrorInput): SarashinaError => {
  const message = Option.match(decodeErrorMessage(input.rawBody), {
    onNone: () => fallbackErrorMessage(input.rawBody, input.response.status),
    onSome: (body) => body.message,
  });
  const retryAfter = Headers.get(input.response.headers, "retry-after");
  return apiError({
    status: input.response.status,
    endpoint: input.meta.endpoint,
    model: input.meta.model,
    message,
    retryAfterSeconds: parseRetryAfter(retryAfter),
  });
};

const isAsciiCategory = (code: string): boolean => {
  if (code.length < MIN_CATEGORY_LENGTH || !Str.startsWith("T")(code)) {
    return false;
  }
  const rest = Str.slice(PASSED_COUNT)(code);
  const parsed = Number(rest);
  return Number.isInteger(parsed) && parsed >= SOLE_COUNT && String(parsed) === rest;
};

const parseUnsafeCategories = (
  lines: readonly string[],
  raw: string,
): Effect.Effect<GuardVerdict, SarashinaError> => {
  const categories = pipe(
    Arr.drop(lines, PASSED_COUNT),
    Arr.flatMap(Str.split(COMMA)),
    Arr.map(Str.trim),
    Arr.filter(Str.isNonEmpty),
  );
  if (Arr.isReadonlyArrayNonEmpty(categories) && pipe(categories, Arr.every(isAsciiCategory))) {
    return Effect.succeed({ status: "unsafe", categories });
  }
  return Effect.fail(parseError("Unexpected guard response format", raw));
};

/** @internal */
export const parseGuardOutput = (raw: string): Effect.Effect<GuardVerdict, SarashinaError> => {
  const normalized = pipe(raw, Str.replaceAll(CRLF, NEWLINE), Str.trim);
  const lines = pipe(normalized, Str.split(NEWLINE), Arr.map(Str.trim), Arr.filter(Str.isNonEmpty));
  const head = Arr.head(lines);
  if (Option.isNone(head)) {
    return Effect.fail(parseError("Empty guard response", raw));
  }
  if (head.value === SAFE_LABEL && lines.length === SOLE_COUNT) {
    return Effect.succeed({ status: "safe" });
  }
  if (head.value === UNSAFE_LABEL) {
    return parseUnsafeCategories(lines, raw);
  }
  return Effect.fail(parseError("Unexpected guard response format", raw));
};

const parseJsonBody = (
  endpoint: string,
  response: HttpClientResponse.HttpClientResponse,
): Effect.Effect<unknown, SarashinaError> =>
  response.json.pipe(
    Effect.mapError((cause) =>
      parseError(`Failed to parse JSON from ${endpoint}: ${String(cause)}`),
    ),
  );

const decodePayload = <Output>(
  endpoint: string,
  decode: (value: unknown) => Effect.Effect<Output, Schema.SchemaError>,
  value: unknown,
): Effect.Effect<Output, SarashinaError> =>
  decode(value).pipe(
    Effect.mapError((cause) =>
      parseError(`Unexpected payload from ${endpoint}: ${cause.message}`, String(value)),
    ),
  );

const requireKey = (apiKey: Option.Option<string>): Effect.Effect<string, SarashinaError> =>
  Effect.fromOption(apiKey).pipe(Effect.mapError(() => configError(MISSING_KEY_MESSAGE)));

const timeoutOf = (options: SarashinaCallOptions): Duration.Duration =>
  Option.getOrElse(Option.fromUndefinedOr(options.timeout), () => DEFAULT_TIMEOUT);

const performAttempt = Effect.fn(function* performAttempt(
  client: HttpClient.HttpClient,
  request: HttpClientRequest.HttpClientRequest,
  meta: HttpCallMeta,
) {
  const started = yield* Clock.currentTimeMillis;
  const response = yield* client.execute(request).pipe(
    Effect.timeout(meta.timeout),
    Effect.mapError((cause) =>
      apiError({
        status: START_OFFSET,
        endpoint: meta.endpoint,
        model: meta.model,
        message: String(cause),
        retryAfterSeconds: Option.none(),
      }),
    ),
  );
  const finished = yield* Clock.currentTimeMillis;
  yield* recordApiCall({
    model: meta.model,
    endpoint: meta.endpoint,
    status: response.status,
    outcome: outcomeOf(response.status),
    durationMs: Num.max(LOWER_BOUND, finished - started),
  });
  if (isOkStatus(response.status)) {
    return response;
  }
  const rawBody = yield* response.text.pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => ""),
  );
  return yield* responseApiError({ meta, response, rawBody });
});

const shouldRetryRateLimit = (error: SarashinaError, attempt: number): boolean =>
  Option.exists(error.status, (code) => code === HTTP_RATE_LIMITED) &&
  attempt < MAX_RATE_LIMIT_RETRIES;

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.sarashina.retry-context */
interface RetryContext {
  readonly client: HttpClient.HttpClient;
  readonly request: HttpClientRequest.HttpClientRequest;
  readonly meta: HttpCallMeta;
}

const executeWithRetry = Effect.fn(function* retrying(
  ctx: RetryContext,
  attempt: number = ABSENT_AMOUNT,
): Effect.fn.Return<HttpClientResponse.HttpClientResponse, SarashinaError> {
  const result = yield* Effect.result(performAttempt(ctx.client, ctx.request, ctx.meta));
  if (Result.isSuccess(result)) {
    return result.success;
  }
  const error = result.failure;
  if (shouldRetryRateLimit(error, attempt)) {
    const waitSeconds = Option.getOrElse(error.retryAfterSeconds, () => DEFAULT_RETRY_SECONDS);
    yield* Effect.sleep(Duration.seconds(waitSeconds));
    return yield* executeWithRetry(ctx, attempt + STEP);
  }
  return yield* error;
});

interface JsonPostInput<Body> {
  readonly options: SarashinaCallOptions;
  readonly endpoint: string;
  readonly model: string;
  readonly schema: Schema.Codec<Body, unknown>;
  readonly payload: Body;
}

const sendJsonRequest = Effect.fn(function* sendJsonRequest<Body>(
  input: JsonPostInput<Body>,
): Effect.fn.Return<unknown, SarashinaError, HttpClient.HttpClient> {
  const client = yield* HttpClient.HttpClient;
  const key = yield* requireKey(input.options.apiKey);
  const request = yield* HttpClientRequest.post(`${SARASHINA_BASE_URL}${input.endpoint}`).pipe(
    HttpClientRequest.bearerToken(key),
    HttpClientRequest.schemaBodyJson(input.schema)(input.payload),
    Effect.mapError((cause) =>
      parseError(`Failed to encode request for ${input.endpoint}: ${String(cause)}`),
    ),
  );
  const meta: HttpCallMeta = {
    endpoint: input.endpoint,
    model: input.model,
    timeout: timeoutOf(input.options),
  };
  const response = yield* executeWithRetry({ client, request, meta });
  return yield* parseJsonBody(input.endpoint, response);
});

const normalizeTranslateRequest = (req: TranslateRequest): TranslateRequest => {
  if (req.target_lang === LangSchema.enums.ja) {
    return Option.match(Option.fromUndefinedOr(req.style), {
      onNone: (): TranslateRequest => ({
        text: req.text,
        source_lang: req.source_lang,
        target_lang: req.target_lang,
      }),
      onSome: (style): TranslateRequest => ({
        text: req.text,
        source_lang: req.source_lang,
        target_lang: req.target_lang,
        style,
      }),
    });
  }
  return { text: req.text, source_lang: req.source_lang, target_lang: req.target_lang };
};

/** @internal */
export const translateText = Effect.fn(function* translateText(
  options: SarashinaCallOptions,
  req: TranslateRequest,
) {
  const json = yield* sendJsonRequest({
    options,
    endpoint: TRANSLATE_ENDPOINT,
    model: "sarashina3.2-translate",
    schema: TranslateRequestSchema,
    payload: normalizeTranslateRequest(req),
  });
  const decoded = yield* decodePayload(TRANSLATE_ENDPOINT, decodeTranslate, json);
  return decoded.translated_text;
});

/** @internal */
export const embedText = Effect.fn(function* embedText(
  options: SarashinaCallOptions,
  input: string,
  taskType: EmbeddingTaskType,
) {
  const json = yield* sendJsonRequest({
    options,
    endpoint: EMBEDDINGS_ENDPOINT,
    model: "sarashina3-embedding",
    schema: EmbeddingRequestSchema,
    payload: { model: "sarashina3-embedding", input, task_type: taskType },
  });
  const decoded = yield* decodePayload(EMBEDDINGS_ENDPOINT, decodeEmbedding, json);
  return Arr.headNonEmpty(decoded.data).embedding;
});

const normalizeRerankRequest = (req: Omit<RerankRequest, "model">): RerankRequest => {
  if (req.task_type === RERANK_TASK_TYPE.customize) {
    return Option.match(Option.fromUndefinedOr(req.query_instruction), {
      onNone: (): RerankRequest => ({
        model: "sarashina3-rerank",
        query: req.query,
        documents: req.documents,
        task_type: req.task_type,
      }),
      onSome: (instruction): RerankRequest => ({
        model: "sarashina3-rerank",
        query: req.query,
        documents: req.documents,
        task_type: req.task_type,
        query_instruction: instruction,
      }),
    });
  }
  return {
    model: "sarashina3-rerank",
    query: req.query,
    documents: req.documents,
    task_type: req.task_type,
  };
};

/** @internal */
export const rerankDocuments = Effect.fn(function* rerankDocuments(
  options: SarashinaCallOptions,
  req: Omit<RerankRequest, "model">,
) {
  const json = yield* sendJsonRequest({
    options,
    endpoint: RERANK_ENDPOINT,
    model: "sarashina3-rerank",
    schema: RerankRequestSchema,
    payload: normalizeRerankRequest(req),
  });
  const decoded = yield* decodePayload(RERANK_ENDPOINT, decodeRerank, json);
  return pipe(
    Arr.headNonEmpty(decoded.data).result,
    Arr.map((item): RerankItem => ({ documentId: item.document_id, score: item.score })),
  );
});

/** @internal */
export const readVision = Effect.fn(function* readVision(
  options: SarashinaCallOptions,
  params: VisionParams,
) {
  const json = yield* sendJsonRequest({
    options,
    endpoint: CHAT_ENDPOINT,
    model: "sarashina3.2v-nano-thinking",
    schema: VisionRequestSchema,
    payload: {
      model: "sarashina3.2v-nano-thinking",
      reasoning_effort: params.effort,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: params.prompt },
            { type: "image_url", image_url: { url: params.imageDataUrl } },
          ],
        },
      ],
    },
  });
  const decoded = yield* decodePayload(CHAT_ENDPOINT, decodeChat, json);
  return Arr.headNonEmpty(decoded.choices).message.content;
});

/** @internal */
export const guardText = Effect.fn(function* guardText(
  options: SarashinaCallOptions,
  text: string,
) {
  const json = yield* sendJsonRequest({
    options,
    endpoint: CHAT_ENDPOINT,
    model: "sarashina3-guard",
    schema: GuardRequestSchema,
    payload: {
      model: "sarashina3-guard",
      messages: [{ role: "user", content: text }],
    },
  });
  const decoded = yield* decodePayload(CHAT_ENDPOINT, decodeChat, json);
  return yield* parseGuardOutput(Arr.headNonEmpty(decoded.choices).message.content);
});

const appendEncodedList = Effect.fn(function* appendEncodedList(
  form: FormData,
  field: string,
  items: Option.Option<readonly string[]>,
) {
  if (Option.isNone(items) || !Arr.isReadonlyArrayNonEmpty(items.value)) {
    return;
  }
  const encoded = yield* encodeStringList(items.value).pipe(
    Effect.mapError((cause) => parseError(`Failed to encode ${field}: ${cause.message}`)),
  );
  form.append(field, encoded);
});

const buildAsrForm = Effect.fn(function* buildAsrForm(params: TranscribeParams) {
  const form = new FormData();
  const bytes = new Uint8Array(params.wav);
  form.append("file", new Blob([bytes], { type: WAV_MIME }), WAV_FILENAME);
  form.append("model", "sarashina3.2-asr");
  form.append("response_format", "verbose_json");
  yield* appendEncodedList(form, "keywords", Option.fromUndefinedOr(params.keywords));
  yield* appendEncodedList(
    form,
    "keyword_readings",
    Option.fromUndefinedOr(params.keywordReadings),
  );
  for (const threshold of Option.toArray(Option.fromUndefinedOr(params.biasingThreshold))) {
    form.append("biasing_threshold", String(threshold));
  }
  return form;
});

/** @internal */
export const transcribeAudio = Effect.fn(function* transcribeAudio(
  options: SarashinaCallOptions,
  params: TranscribeParams,
): Effect.fn.Return<AsrVerboseResponse, SarashinaError, HttpClient.HttpClient> {
  const client = yield* HttpClient.HttpClient;
  const key = yield* requireKey(options.apiKey);
  const form = yield* buildAsrForm(params);
  const request = HttpClientRequest.post(`${SARASHINA_BASE_URL}${ASR_ENDPOINT}`).pipe(
    HttpClientRequest.bearerToken(key),
    HttpClientRequest.setBody(HttpBody.formData(form)),
  );
  const meta: HttpCallMeta = {
    endpoint: ASR_ENDPOINT,
    model: "sarashina3.2-asr",
    timeout: timeoutOf(options),
  };
  const response = yield* executeWithRetry({ client, request, meta });
  const json = yield* parseJsonBody(ASR_ENDPOINT, response);
  return yield* decodePayload(ASR_ENDPOINT, decodeAsr, json);
});

/** @internal */
export const listModels = Effect.fn(function* listModels(
  options: SarashinaCallOptions,
): Effect.fn.Return<readonly string[], SarashinaError, HttpClient.HttpClient> {
  const client = yield* HttpClient.HttpClient;
  const key = yield* requireKey(options.apiKey);
  const request = HttpClientRequest.get(`${SARASHINA_BASE_URL}${MODELS_ENDPOINT}`).pipe(
    HttpClientRequest.bearerToken(key),
  );
  const meta: HttpCallMeta = {
    endpoint: MODELS_ENDPOINT,
    model: "models",
    timeout: timeoutOf(options),
  };
  const response = yield* executeWithRetry({ client, request, meta });
  const json = yield* parseJsonBody(MODELS_ENDPOINT, response);
  const decoded = yield* decodePayload(MODELS_ENDPOINT, decodeModels, json);
  return pipe(
    decoded.data,
    Arr.map((entry) => entry.id),
  );
});
