import { Array as Arr, Effect, FileSystem, Option } from "effect";

import {
  DEFAULT_BIASING_THRESHOLD,
  ReasoningEffortSchema,
  collectRepoKeywords,
  prepareAudioChunks,
  prepareImageDataUrl,
  readVision,
  transcribeAudio,
  validateKeywordsAndReadings,
} from "#hooks/index.ts";
import type { TranscribeParams, ValidatedBias } from "#hooks/index.ts";

import { requireConfig } from "./ops-text.ts";
import type { ReadVisionArgs, TranscribeAudioArgs } from "./tools.ts";

/** @hime5 sarashina-equipment.mcp-ops-media.sequential */
const SEQUENTIAL = 1;
/** @hime5 sarashina-equipment.mcp-ops-media.default-vision-prompt */
const DEFAULT_VISION_PROMPT =
  "この画像の内容を読み取り、文字・図表・数値を可能な限り構造化テキスト（Markdown の見出し・表・箇条書き）で正確に書き出してください。";

/** @internal */
export const readVisionOp = Effect.fn(function* readVisionOp(args: ReadVisionArgs) {
  const config = yield* requireConfig();
  const imageDataUrl = yield* prepareImageDataUrl(args.imagePath).pipe(
    Effect.mapError((cause) => cause.message),
  );
  const prompt = Option.getOrElse(Option.fromUndefinedOr(args.prompt), () => DEFAULT_VISION_PROMPT);
  const effort = Option.getOrElse(
    Option.fromUndefinedOr(args.effort),
    () => ReasoningEffortSchema.enums.medium,
  );
  return yield* readVision({ apiKey: config.apiKey }, { imageDataUrl, prompt, effort }).pipe(
    Effect.mapError((cause) => cause.message),
  );
});

const buildTranscribeParams = (wav: Uint8Array, bias: ValidatedBias): TranscribeParams => ({
  wav,
  keywords: bias.keywords,
  keywordReadings: bias.keywordReadings,
  biasingThreshold: bias.biasingThreshold,
});

const writeOrReturnTranscript = Effect.fn(function* writeOrReturnTranscript(
  outputPath: Option.Option<string>,
  text: string,
) {
  if (Option.isNone(outputPath)) {
    return text;
  }
  const fs = yield* FileSystem.FileSystem;
  yield* fs
    .writeFileString(outputPath.value, text)
    .pipe(Effect.mapError((cause) => `書き起こしファイルの保存に失敗しました: ${String(cause)}`));
  return `書き起こし結果を ${outputPath.value} へ保存しました。`;
});

const resolveBias = Effect.fn(
  function* resolveBias(args: TranscribeAudioArgs) {
    const cwd = Option.getOrElse(Option.fromUndefinedOr(args.cwd), () => process.cwd());
    const collected = yield* collectRepoKeywords(
      cwd,
      Option.fromUndefinedOr(args.keywordsPath),
      Option.fromUndefinedOr(args.readingsPath),
    );
    const threshold = Option.getOrElse(
      Option.fromUndefinedOr(args.threshold),
      () => DEFAULT_BIASING_THRESHOLD,
    );
    return yield* validateKeywordsAndReadings(collected.keywords, collected.readings, threshold);
  },
  Effect.mapError((cause) => cause.message),
);

/** @internal */
export const transcribeAudioOp = Effect.fn(function* transcribeAudioOp(args: TranscribeAudioArgs) {
  const config = yield* requireConfig();
  const bias = yield* resolveBias(args);
  const chunks = yield* prepareAudioChunks(args.audioPath).pipe(
    Effect.mapError((cause) => cause.message),
  );
  const transcripts = yield* Effect.forEach(
    chunks,
    (wav) =>
      transcribeAudio({ apiKey: config.apiKey }, buildTranscribeParams(wav, bias)).pipe(
        Effect.mapBoth({
          onFailure: (cause) => cause.message,
          onSuccess: (result) => result.text,
        }),
      ),
    { concurrency: SEQUENTIAL },
  );
  return yield* writeOrReturnTranscript(
    Option.fromUndefinedOr(args.outputPath),
    Arr.join(transcripts, "\n"),
  );
});
