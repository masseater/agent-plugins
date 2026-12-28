import { Schema } from "effect";
import { Tool, Toolkit } from "effect/ai";

import { LangSchema, ReasoningEffortSchema, TranslateStyleSchema } from "#/hooks/index.ts";

/** @hime5 sarashina-equipment.mcp-tools.display-action-schema */
export const DisplayActionSchema = Schema.Enum({
  on: "on",
  off: "off",
  status: "status",
} as const);

/** @hime5 sarashina-equipment.mcp-tools.output-format-schema */
export const OutputFormatSchema = Schema.Enum({
  json: "json",
  markdown: "markdown",
} as const);
export type OutputFormat = typeof OutputFormatSchema.Type;

/** @hime5 sarashina-equipment.mcp-tools.display-mode-args */
const DisplayModeArgsSchema = Schema.Struct({
  action: Schema.optional(
    DisplayActionSchema.annotate({
      description: "Display mode action: on, off, or status (defaults to on)",
    }),
  ),
  session: Schema.NonEmptyString.annotate({
    description: "Claude Code session ID (pass CLAUDE_SESSION_ID)",
  }),
});
export type DisplayModeArgs = typeof DisplayModeArgsSchema.Type;

/** @hime5 sarashina-equipment.mcp-tools.translate-markdown-args */
const TranslateMarkdownArgsSchema = Schema.Struct({
  inputPath: Schema.NonEmptyString.annotate({
    description: "Path to the Markdown file to translate",
  }),
  from: Schema.optional(
    LangSchema.annotate({ description: "Source language (en or ja, defaults to en)" }),
  ),
  to: Schema.optional(
    LangSchema.annotate({ description: "Target language (ja or en, defaults to ja)" }),
  ),
  style: Schema.optional(
    TranslateStyleSchema.annotate({
      description: "Japanese output style (auto, plain, or polite; defaults to plugin setting)",
    }),
  ),
  outputPath: Schema.optional(
    Schema.NonEmptyString.annotate({
      description: "Optional output file path; returns translated Markdown directly when omitted",
    }),
  ),
});
export type TranslateMarkdownArgs = typeof TranslateMarkdownArgsSchema.Type;

/** @hime5 sarashina-equipment.mcp-tools.rerank-candidates-args */
const RerankCandidatesArgsSchema = Schema.Struct({
  query: Schema.NonEmptyString.annotate({ description: "Search intent or query text" }),
  instruction: Schema.optional(
    Schema.String.annotate({
      description: "Custom Japanese ranking instruction (uses CUSTOMIZE task type)",
    }),
  ),
  candidates: Schema.optional(
    Schema.Array(Schema.String).annotate({
      description: "Candidate document strings to rank",
    }),
  ),
  inputPath: Schema.optional(
    Schema.NonEmptyString.annotate({
      description: "Path to a JSON string-array or newline-separated candidate file",
    }),
  ),
  top: Schema.optional(
    Schema.Int.annotate({ description: "Number of top candidates to return (defaults to 10)" }),
  ),
  format: Schema.optional(
    OutputFormatSchema.annotate({
      description: "Output format: markdown or json (defaults to markdown)",
    }),
  ),
});
export type RerankCandidatesArgs = typeof RerankCandidatesArgsSchema.Type;

/** @hime5 sarashina-equipment.mcp-tools.read-vision-args */
const ReadVisionArgsSchema = Schema.Struct({
  imagePath: Schema.NonEmptyString.annotate({
    description: "Path to a PNG/JPEG image (or ffmpeg-convertible image)",
  }),
  prompt: Schema.optional(
    Schema.String.annotate({
      description: "Extraction instruction (defaults to Japanese structured Markdown extraction)",
    }),
  ),
  effort: Schema.optional(
    ReasoningEffortSchema.annotate({
      description: "Thinking effort: low, medium, or high (defaults to medium)",
    }),
  ),
});
export type ReadVisionArgs = typeof ReadVisionArgsSchema.Type;

/** @hime5 sarashina-equipment.mcp-tools.guard-check-args */
const GuardCheckArgsSchema = Schema.Struct({
  text: Schema.optional(
    Schema.String.annotate({ description: "Text content to inspect before publishing" }),
  ),
  filePath: Schema.optional(
    Schema.NonEmptyString.annotate({
      description: "Path to a text file to inspect when text is omitted",
    }),
  ),
});
export type GuardCheckArgs = typeof GuardCheckArgsSchema.Type;

/** @hime5 sarashina-equipment.mcp-tools.transcribe-audio-args */
const TranscribeAudioArgsSchema = Schema.Struct({
  audioPath: Schema.NonEmptyString.annotate({
    description: "Path to the audio file to transcribe",
  }),
  keywordsPath: Schema.optional(
    Schema.NonEmptyString.annotate({
      description: "Optional path to a JSON array or newline/comma-separated keywords file",
    }),
  ),
  readingsPath: Schema.optional(
    Schema.NonEmptyString.annotate({
      description:
        "Optional path to a JSON array or newline/comma-separated katakana readings file",
    }),
  ),
  threshold: Schema.optional(
    Schema.Finite.annotate({
      description: "Keyword biasing threshold in (0, 1] (defaults to 0.5)",
    }),
  ),
  outputPath: Schema.optional(
    Schema.NonEmptyString.annotate({
      description: "Optional output file path; returns transcript text directly when omitted",
    }),
  ),
  cwd: Schema.optional(
    Schema.NonEmptyString.annotate({
      description: "Repository root used to gather keyword candidates",
    }),
  ),
});
export type TranscribeAudioArgs = typeof TranscribeAudioArgsSchema.Type;

/** @hime5 sarashina-equipment.mcp-tools.check-auth */
const CheckAuth = Tool.make("check_auth", {
  description:
    "Verify Sarashina API key configuration and connectivity via GET /v1/models. Reports whether the key is set, reachable from Japan, and shows setup instructions when missing or invalid.",
  parameters: Tool.EmptyParams,
  success: Schema.String,
  failure: Schema.String,
});

/** @hime5 sarashina-equipment.mcp-tools.display-mode */
const DisplayMode = Tool.make("display_mode", {
  description:
    "Toggle or inspect Japanese display mode for the current Claude Code session using the plugin's Sarashina configuration.",
  parameters: DisplayModeArgsSchema,
  success: Schema.String,
  failure: Schema.String,
});

/** @hime5 sarashina-equipment.mcp-tools.translate-markdown */
const TranslateMarkdown = Tool.make("translate_markdown", {
  description:
    "Translate a Markdown file between English and Japanese via sarashina3.2-translate while preserving fenced code blocks, GFM tables, inline code, and bare URLs.",
  parameters: TranslateMarkdownArgsSchema,
  success: Schema.String,
  failure: Schema.String,
});

/** @hime5 sarashina-equipment.mcp-tools.rerank-candidates */
const RerankCandidates = Tool.make("rerank_candidates", {
  description:
    "Rerank candidate documents or file paths against a query using sarashina3-rerank, with optional Japanese CUSTOMIZE instructions.",
  parameters: RerankCandidatesArgsSchema,
  success: Schema.String,
  failure: Schema.String,
});

/** @hime5 sarashina-equipment.mcp-tools.read-vision */
const ReadVision = Tool.make("read_vision", {
  description:
    "Read a Japanese diagram, screenshot, or document image via sarashina3.2v-nano-thinking and return structured Markdown text.",
  parameters: ReadVisionArgsSchema,
  success: Schema.String,
  failure: Schema.String,
});

/** @hime5 sarashina-equipment.mcp-tools.guard-check */
const GuardCheck = Tool.make("guard_check", {
  description:
    "Inspect pre-publish text or file content with sarashina3-guard for safety or misinformation categories (T1-T12).",
  parameters: GuardCheckArgsSchema,
  success: Schema.String,
  failure: Schema.String,
});

/** @hime5 sarashina-equipment.mcp-tools.transcribe-audio */
const TranscribeAudio = Tool.make("transcribe_audio", {
  description:
    "Transcribe Japanese audio with sarashina3.2-asr using repository keyword biasing (up to 200 keywords).",
  parameters: TranscribeAudioArgsSchema,
  success: Schema.String,
  failure: Schema.String,
});

/**
 * @hime5 sarashina-equipment.mcp-tools.sarashina-tools
 * @internal
 */
export const SarashinaTools = Toolkit.make(
  CheckAuth,
  DisplayMode,
  TranslateMarkdown,
  RerankCandidates,
  ReadVision,
  GuardCheck,
  TranscribeAudio,
);
