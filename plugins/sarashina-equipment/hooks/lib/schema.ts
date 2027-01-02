import { Option, Schema } from "effect";

/** @hime5 sarashina-equipment.hooks.lib.schema.base-url */
export const SARASHINA_BASE_URL = "https://api.sarashina.ai";

/**
 * @hime5 sarashina-equipment.hooks.lib.schema.translate-style-schema
 */
export const TranslateStyleSchema = Schema.Enum({
  auto: "auto",
  plain: "plain",
  polite: "polite",
} as const);
export type TranslateStyle = typeof TranslateStyleSchema.Type;

/** @hime5 sarashina-equipment.hooks.lib.schema.lang-schema */
export const LangSchema = Schema.Enum({ ja: "ja", en: "en" } as const);
export type Lang = typeof LangSchema.Type;

/** @hime5 sarashina-equipment.hooks.lib.schema.translate-direction-schema */
export const TranslateDirectionSchema = Schema.Enum({
  enToJa: "en-to-ja",
  jaToEn: "ja-to-en",
} as const);
export type TranslateDirection = typeof TranslateDirectionSchema.Type;

/**
 * @hime5 sarashina-equipment.hooks.lib.schema.reasoning-effort-schema
 */
export const ReasoningEffortSchema = Schema.Enum({
  low: "low",
  medium: "medium",
  high: "high",
} as const);
export type ReasoningEffort = typeof ReasoningEffortSchema.Type;

/** @hime5 sarashina-equipment.hooks.lib.schema.embedding-task-type-schema */
export const EmbeddingTaskTypeSchema = Schema.Enum({
  retrievalDocument: "RETRIEVAL_DOCUMENT",
  retrievalQuery: "RETRIEVAL_QUERY",
  questionAnswering: "QUESTION_ANSWERING",
  factVerification: "FACT_VERIFICATION",
  semanticSimilarity: "SEMANTIC_SIMILARITY",
  classification: "CLASSIFICATION",
  clustering: "CLUSTERING",
} as const);
export type EmbeddingTaskType = typeof EmbeddingTaskTypeSchema.Type;

/** @hime5 sarashina-equipment.hooks.lib.schema.rerank-task-type-by-name */
export const RERANK_TASK_TYPE = {
  generalRetrieval: "GENERAL_RETRIEVAL",
  generalQa: "GENERAL_QA",
  newsRetrieval: "NEWS_RETRIEVAL",
  semanticSimilarity: "SEMANTIC_SIMILARITY",
  customize: "CUSTOMIZE",
} as const;

export const RerankTaskTypeSchema = Schema.Literals([
  RERANK_TASK_TYPE.generalRetrieval,
  RERANK_TASK_TYPE.generalQa,
  RERANK_TASK_TYPE.newsRetrieval,
  RERANK_TASK_TYPE.semanticSimilarity,
  RERANK_TASK_TYPE.customize,
]);

/** @hime5 sarashina-equipment.hooks.lib.schema.translate-request-schema */
export const TranslateRequestSchema = Schema.Struct({
  text: Schema.String,
  source_lang: LangSchema,
  target_lang: LangSchema,
  style: Schema.optionalKey(TranslateStyleSchema),
});
export type TranslateRequest = typeof TranslateRequestSchema.Type;

/** @hime5 sarashina-equipment.hooks.lib.schema.translate-response-schema */
export const TranslateResponseSchema = Schema.Struct({
  translated_text: Schema.String,
});

/** @hime5 sarashina-equipment.hooks.lib.schema.embedding-request-schema */
export const EmbeddingRequestSchema = Schema.Struct({
  model: Schema.Literal("sarashina3-embedding"),
  input: Schema.String,
  task_type: EmbeddingTaskTypeSchema,
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.schema.embedding-item-schema */
const EmbeddingItemSchema = Schema.Struct({
  index: Schema.Finite,
  embedding: Schema.Array(Schema.Finite),
});

/** @hime5 sarashina-equipment.hooks.lib.schema.embedding-response-schema */
export const EmbeddingResponseSchema = Schema.Struct({
  data: Schema.NonEmptyArray(EmbeddingItemSchema),
});

/** @hime5 sarashina-equipment.hooks.lib.schema.rerank-request-schema */
export const RerankRequestSchema = Schema.Struct({
  model: Schema.Literal("sarashina3-rerank"),
  query: Schema.String,
  documents: Schema.NonEmptyArray(Schema.String),
  task_type: RerankTaskTypeSchema,
  query_instruction: Schema.optionalKey(Schema.String),
});
export type RerankRequest = typeof RerankRequestSchema.Type;

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.schema.rerank-result-item-schema */
const RerankResultItemSchema = Schema.Struct({
  document_id: Schema.Finite,
  score: Schema.Finite,
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.schema.rerank-result-group-schema */
const RerankResultGroupSchema = Schema.Struct({
  result: Schema.Array(RerankResultItemSchema),
});

/** @hime5 sarashina-equipment.hooks.lib.schema.rerank-response-schema */
export const RerankResponseSchema = Schema.Struct({
  data: Schema.NonEmptyArray(RerankResultGroupSchema),
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.schema.chat-message-schema */
const ChatMessageSchema = Schema.Struct({ content: Schema.String });
/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.schema.chat-choice-schema */
const ChatChoiceSchema = Schema.Struct({ message: ChatMessageSchema });

/** @hime5 sarashina-equipment.hooks.lib.schema.chat-completion-response-schema */
export const ChatCompletionResponseSchema = Schema.Struct({
  choices: Schema.NonEmptyArray(ChatChoiceSchema),
});

/** @hime5 sarashina-equipment.hooks.lib.schema.guard-verdict-schema */
export const GuardVerdictSchema = Schema.Union([
  Schema.Struct({ status: Schema.Literal("safe") }),
  Schema.Struct({
    status: Schema.Literal("unsafe"),
    categories: Schema.NonEmptyArray(Schema.String),
  }),
]);
export type GuardVerdict = typeof GuardVerdictSchema.Type;

/** @hime5 sarashina-equipment.hooks.lib.schema.asr-verbose-response-schema */
export const AsrVerboseResponseSchema = Schema.Struct({
  text: Schema.String,
  language: Schema.String,
  duration: Schema.Finite,
});
export type AsrVerboseResponse = typeof AsrVerboseResponseSchema.Type;

/** @hime5 sarashina-equipment.hooks.lib.schema.display-state-schema */
export const DisplayStateSchema = Schema.Struct({
  openFence: Schema.OptionFromNullOr(Schema.String),
  translatedChunks: Schema.Record(Schema.String, Schema.String),
});
export type DisplayState = typeof DisplayStateSchema.Type;

/** @hime5 sarashina-equipment.hooks.lib.schema.empty-display-state */
export const emptyDisplayState: DisplayState = {
  openFence: Option.none(),
  translatedChunks: {},
};

/**
 * @hime5 sarashina-equipment.hooks.lib.schema.rewrite-schema
 */
export const RewriteSchema = Schema.Enum({
  unknown: "unknown",
  ok: "ok",
  refused: "refused",
} as const);
export type RewriteMode = typeof RewriteSchema.Type;

const taggedError = Schema.TaggedError;

/** @hime5 sarashina-equipment.hooks.lib.schema.sarashina-error-kind-by-name */
const SARASHINA_ERROR_KIND = {
  api: "api",
  config: "config",
  parse: "parse",
  input: "input",
} as const;

export const SarashinaErrorKindSchema = Schema.Literals([
  SARASHINA_ERROR_KIND.api,
  SARASHINA_ERROR_KIND.config,
  SARASHINA_ERROR_KIND.parse,
  SARASHINA_ERROR_KIND.input,
]);

export class SarashinaError extends taggedError<
  SarashinaError,
  { readonly brand: unique symbol }
>()("SarashinaError", {
  kind: SarashinaErrorKindSchema,
  message: Schema.String,
  status: Schema.OptionFromNullOr(Schema.Finite),
  endpoint: Schema.OptionFromNullOr(Schema.String),
  model: Schema.OptionFromNullOr(Schema.String),
  retryAfterSeconds: Schema.OptionFromNullOr(Schema.Finite),
  raw: Schema.OptionFromNullOr(Schema.String),
}) {}

/** @hime5 sarashina-equipment.hooks.lib.schema.api-error-input */
export interface ApiErrorInput {
  readonly status: number;
  readonly endpoint: string;
  readonly model: string;
  readonly message: string;
  readonly retryAfterSeconds: Option.Option<number>;
}

/** @internal */
export const apiError = (input: ApiErrorInput): SarashinaError =>
  SarashinaError.make({
    kind: SARASHINA_ERROR_KIND.api,
    message: input.message,
    status: Option.some(input.status),
    endpoint: Option.some(input.endpoint),
    model: Option.some(input.model),
    retryAfterSeconds: input.retryAfterSeconds,
    raw: Option.none(),
  });

/** @internal */
export const configError = (message: string): SarashinaError =>
  SarashinaError.make({
    kind: SARASHINA_ERROR_KIND.config,
    message,
    status: Option.none(),
    endpoint: Option.none(),
    model: Option.none(),
    retryAfterSeconds: Option.none(),
    raw: Option.none(),
  });

/** @internal */
export const parseError = (message: string, raw = ""): SarashinaError =>
  SarashinaError.make({
    kind: SARASHINA_ERROR_KIND.parse,
    message,
    status: Option.none(),
    endpoint: Option.none(),
    model: Option.none(),
    retryAfterSeconds: Option.none(),
    raw: Option.some(raw),
  });

/** @internal */
export const inputError = (message: string): SarashinaError =>
  SarashinaError.make({
    kind: SARASHINA_ERROR_KIND.input,
    message,
    status: Option.none(),
    endpoint: Option.none(),
    model: Option.none(),
    retryAfterSeconds: Option.none(),
    raw: Option.none(),
  });

/** @hime5 sarashina-equipment.hooks.lib.schema.model-entry-schema */
const ModelEntrySchema = Schema.Struct({ id: Schema.String });

/** @hime5 sarashina-equipment.hooks.lib.schema.models-response-schema */
export const ModelsResponseSchema = Schema.Struct({ data: Schema.Array(ModelEntrySchema) });

/** @hime5 sarashina-equipment.hooks.lib.schema.vision-text-part-schema */
const VisionTextPartSchema = Schema.Struct({ type: Schema.Literal("text"), text: Schema.String });
/** @hime5 sarashina-equipment.hooks.lib.schema.vision-image-url-schema */
const VisionImageUrlSchema = Schema.Struct({ url: Schema.String });
/** @hime5 sarashina-equipment.hooks.lib.schema.vision-image-part-schema */
const VisionImagePartSchema = Schema.Struct({
  type: Schema.Literal("image_url"),
  image_url: VisionImageUrlSchema,
});
/** @hime5 sarashina-equipment.hooks.lib.schema.vision-content-part-schema */
const VisionContentPartSchema = Schema.Union([VisionTextPartSchema, VisionImagePartSchema]);
/** @hime5 sarashina-equipment.hooks.lib.schema.vision-message-schema */
const VisionMessageSchema = Schema.Struct({
  role: Schema.Literal("user"),
  content: Schema.Array(VisionContentPartSchema),
});

/** @hime5 sarashina-equipment.hooks.lib.schema.vision-request-schema */
export const VisionRequestSchema = Schema.Struct({
  model: Schema.Literal("sarashina3.2v-nano-thinking"),
  reasoning_effort: ReasoningEffortSchema,
  messages: Schema.Array(VisionMessageSchema),
});

/** @hime5 sarashina-equipment.hooks.lib.schema.guard-message-schema */
const GuardMessageSchema = Schema.Struct({ role: Schema.Literal("user"), content: Schema.String });

/** @hime5 sarashina-equipment.hooks.lib.schema.guard-request-schema */
export const GuardRequestSchema = Schema.Struct({
  model: Schema.Literal("sarashina3-guard"),
  messages: Schema.Array(GuardMessageSchema),
});

/** @hime5 sarashina-equipment.hooks.lib.schema.error-body-schema */
export const ErrorBodySchema = Schema.Struct({ message: Schema.String });

/** @hime5 sarashina-equipment.hooks.lib.schema.rerank-item */
export interface RerankItem {
  readonly documentId: number;
  readonly score: number;
}

/** @hime5 sarashina-equipment.hooks.lib.schema.vision-params */
export interface VisionParams {
  readonly imageDataUrl: string;
  readonly prompt: string;
  readonly effort: ReasoningEffort;
}

/** @hime5 sarashina-equipment.hooks.lib.schema.transcribe-params */
export interface TranscribeParams {
  readonly wav: Uint8Array;
  readonly keywords?: readonly string[];
  readonly keywordReadings?: readonly string[];
  readonly biasingThreshold?: number;
}
