import { PACKAGE_JSON_FILE } from "@r_masseater/glossary";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Number as Num,
  Option,
  Path,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

import { parseLineEntries } from "./cli-helpers.ts";
import { inputError } from "./schema.ts";
import type { SarashinaError } from "./schema.ts";
import { codePointsOf } from "./text-units.ts";

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.max-keywords */
export const MAX_KEYWORDS = 200;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.max-keyword-codepoints */
export const MAX_KEYWORD_CODEPOINTS = 64;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.required-sample-rate */
export const REQUIRED_SAMPLE_RATE = 16_000;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.required-channels */
export const REQUIRED_CHANNELS = 1;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.required-bits */
export const REQUIRED_BITS_PER_SAMPLE = 16;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.min-duration-seconds */
export const MIN_DURATION_SECONDS = 0.1;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.max-duration-seconds */
export const MAX_DURATION_SECONDS = 60;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.chunk-duration-seconds */
const CHUNK_DURATION_SECONDS = 58;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.max-wav-bytes */
export const MAX_WAV_BYTES = 2_097_152;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.pcm-format */
const PCM_FORMAT = 1;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.start-offset */
const START_OFFSET = 0;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.initial-count */
const INITIAL_COUNT = 0;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.absent-amount */
const ABSENT_AMOUNT = 0;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.lower-bound */
const LOWER_BOUND = 0;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.empty-size */
const EMPTY_SIZE = 0;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.riff-mark-at */
const RIFF_MARK_AT = 0;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.shortest-keyword */
const SHORTEST_KEYWORD = 1;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.code-b */
const CODE_B = 1;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.highest-threshold */
const HIGHEST_THRESHOLD = 1;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.sequential */
const SEQUENTIAL = 1;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.code-c */
const CODE_C = 2;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.channels-at */
const CHANNELS_AT = 2;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.chunk-alignment */
const CHUNK_ALIGNMENT = 2;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.code-d */
const CODE_D = 3;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.sample-rate-at */
const SAMPLE_RATE_AT = 4;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.chunk-size-at */
const CHUNK_SIZE_AT = 4;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.chunk-header-size */
const CHUNK_HEADER_SIZE = 8;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.bits-per-byte */
const BITS_PER_BYTE = 8;

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.wave-mark-at */
const WAVE_MARK_AT = 8;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.twelve */
const TWELVE = 12;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.fourteen */
const FOURTEEN = 14;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.sixteen */
const SIXTEEN = 16;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.wav-header-bytes */
const WAV_HEADER_BYTES = 44;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.duration-decimals */
const DURATION_DECIMALS = 2;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.katakana-start */
const KATAKANA_START = 12_449;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.katakana-end */
const KATAKANA_END = 12_534;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.prolonged-mark */
const PROLONGED_MARK = 12_540;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.middle-dot */
const MIDDLE_DOT = 12_539;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.ascii-space */
const ASCII_SPACE = 0x20;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.ideographic-space */
const IDEOGRAPHIC_SPACE = 0x30_00;
/** @hime5 sarashina-equipment.hooks.lib.audio-prep.default-threshold */
export const DEFAULT_BIASING_THRESHOLD = 0.5;

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.audio-prep.package-name-schema */
const PackageNameSchema = Schema.Struct({ name: Schema.optional(Schema.String) });
const decodePackageName = Schema.decodeUnknownOption(Schema.fromJsonString(PackageNameSchema));
const inKatakanaRange = Num.between({ minimum: KATAKANA_START, maximum: KATAKANA_END });
const inDurationRange = Num.between({
  minimum: MIN_DURATION_SECONDS,
  maximum: MAX_DURATION_SECONDS,
});
const inKeywordLenRange = Num.between({
  minimum: SHORTEST_KEYWORD,
  maximum: MAX_KEYWORD_CODEPOINTS,
});

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.wav-info */
export interface WavInfo {
  readonly audioFormat: number;
  readonly channels: number;
  readonly sampleRate: number;
  readonly bitsPerSample: number;
  readonly dataBytes: number;
  readonly durationSeconds: number;
  readonly totalBytes: number;
  readonly valid: boolean;
  readonly reason: string;
}

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.audio-prep.wav-parse-state */
interface WavParseState {
  readonly audioFormat: number;
  readonly channels: number;
  readonly sampleRate: number;
  readonly bitsPerSample: number;
  readonly dataBytes: number;
  readonly sawFmt: boolean;
  readonly sawData: boolean;
}

const emptyWavInfo = (totalBytes: number, reason: string): WavInfo => ({
  audioFormat: START_OFFSET,
  channels: INITIAL_COUNT,
  sampleRate: START_OFFSET,
  bitsPerSample: INITIAL_COUNT,
  dataBytes: START_OFFSET,
  durationSeconds: START_OFFSET,
  totalBytes,
  valid: false,
  reason,
});

const byteAt = (bytes: Uint8Array, offset: number): number =>
  Option.getOrElse(Option.fromUndefinedOr(bytes[offset]), () => ABSENT_AMOUNT);

const asciiFour = (bytes: Uint8Array, offset: number): string =>
  String.fromCodePoint(
    byteAt(bytes, offset),
    byteAt(bytes, offset + CODE_B),
    byteAt(bytes, offset + CODE_C),
    byteAt(bytes, offset + CODE_D),
  );

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.audio-prep.chunk-step-context */
interface ChunkStepContext {
  readonly bytes: Uint8Array;
  readonly view: DataView;
  readonly offset: number;
}

const readFmtChunk = (state: WavParseState, view: DataView, payload: number): WavParseState => ({
  ...state,
  audioFormat: view.getUint16(payload, true),
  channels: view.getUint16(payload + CHANNELS_AT, true),
  sampleRate: view.getUint32(payload + SAMPLE_RATE_AT, true),
  bitsPerSample: view.getUint16(payload + FOURTEEN, true),
  sawFmt: true,
});

const applyWavChunk = (
  state: WavParseState,
  ctx: ChunkStepContext,
): { readonly state: WavParseState; readonly nextOffset: number } => {
  const id = asciiFour(ctx.bytes, ctx.offset);
  const size = ctx.view.getUint32(ctx.offset + CHUNK_SIZE_AT, true);
  const payload = ctx.offset + CHUNK_HEADER_SIZE;
  let nextState = state;
  if (id === "fmt " && size >= SIXTEEN && payload + SIXTEEN <= ctx.bytes.byteLength) {
    nextState = readFmtChunk(state, ctx.view, payload);
  } else if (id === "data") {
    const dataBytes = Num.clamp(size, {
      minimum: LOWER_BOUND,
      maximum: Num.max(LOWER_BOUND, ctx.bytes.byteLength - payload),
    });
    nextState = { ...state, dataBytes, sawData: true };
  }
  return { state: nextState, nextOffset: payload + size + (size % CHUNK_ALIGNMENT) };
};

const parseWavChunks = (bytes: Uint8Array, view: DataView): WavParseState => {
  let state: WavParseState = {
    audioFormat: START_OFFSET,
    channels: INITIAL_COUNT,
    sampleRate: START_OFFSET,
    bitsPerSample: INITIAL_COUNT,
    dataBytes: START_OFFSET,
    sawFmt: false,
    sawData: false,
  };
  let offset = TWELVE;
  while (offset + CHUNK_HEADER_SIZE <= bytes.byteLength) {
    const step = applyWavChunk(state, { bytes, view, offset });
    ({ state } = step);
    offset = step.nextOffset;
  }
  return state;
};

const formatReason = (parsed: WavParseState): Option.Option<string> => {
  if (parsed.audioFormat !== PCM_FORMAT) {
    return Option.some(`Audio format ${parsed.audioFormat} is not PCM (${PCM_FORMAT})`);
  }
  if (parsed.channels !== REQUIRED_CHANNELS) {
    return Option.some(`Channel count ${parsed.channels} is not mono (${REQUIRED_CHANNELS})`);
  }
  if (parsed.sampleRate !== REQUIRED_SAMPLE_RATE) {
    return Option.some(`Sample rate ${parsed.sampleRate} is not ${REQUIRED_SAMPLE_RATE} Hz`);
  }
  if (parsed.bitsPerSample !== REQUIRED_BITS_PER_SAMPLE) {
    return Option.some(`Bit depth ${parsed.bitsPerSample} is not ${REQUIRED_BITS_PER_SAMPLE}-bit`);
  }
  return Option.none();
};

const wavConstraintReason = (
  parsed: WavParseState,
  durationSeconds: number,
  totalBytes: number,
): string => {
  const fmtIssue = formatReason(parsed);
  if (Option.isSome(fmtIssue)) {
    return fmtIssue.value;
  }
  if (!inDurationRange(durationSeconds)) {
    return `Duration ${durationSeconds.toFixed(DURATION_DECIMALS)}s is outside [${MIN_DURATION_SECONDS}, ${MAX_DURATION_SECONDS}]s`;
  }
  if (totalBytes > MAX_WAV_BYTES) {
    return `WAV size ${totalBytes} bytes exceeds ${MAX_WAV_BYTES} bytes`;
  }
  return "";
};

const computeDuration = (parsed: WavParseState): number => {
  const bytesPerSecond =
    parsed.sampleRate * parsed.channels * (parsed.bitsPerSample / BITS_PER_BYTE);
  if (bytesPerSecond > EMPTY_SIZE) {
    return parsed.dataBytes / bytesPerSecond;
  }
  return ABSENT_AMOUNT;
};

const buildWavInfo = (parsed: WavParseState, totalBytes: number): WavInfo => {
  const durationSeconds = computeDuration(parsed);
  const reason = wavConstraintReason(parsed, durationSeconds, totalBytes);
  return {
    audioFormat: parsed.audioFormat,
    channels: parsed.channels,
    sampleRate: parsed.sampleRate,
    bitsPerSample: parsed.bitsPerSample,
    dataBytes: parsed.dataBytes,
    durationSeconds,
    totalBytes,
    valid: Str.isEmpty(reason),
    reason,
  };
};

/** @internal */
export const inspectWavHeader = (bytes: Uint8Array): WavInfo => {
  if (bytes.byteLength < WAV_HEADER_BYTES) {
    return emptyWavInfo(bytes.byteLength, `WAV file is shorter than ${WAV_HEADER_BYTES} bytes`);
  }
  if (asciiFour(bytes, RIFF_MARK_AT) !== "RIFF" || asciiFour(bytes, WAVE_MARK_AT) !== "WAVE") {
    return emptyWavInfo(bytes.byteLength, "File does not have RIFF/WAVE header");
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const parsed = parseWavChunks(bytes, view);
  if (!parsed.sawFmt || !parsed.sawData) {
    return emptyWavInfo(bytes.byteLength, "Missing fmt or data chunk in WAV");
  }
  return buildWavInfo(parsed, bytes.byteLength);
};

const isAllowedReadingChar = (ch: string): boolean => {
  const codeOpt = Str.codePointAt(START_OFFSET)(ch);
  if (Option.isNone(codeOpt)) {
    return false;
  }
  const code = codeOpt.value;
  if (inKatakanaRange(code)) {
    return true;
  }
  return (
    code === PROLONGED_MARK ||
    code === MIDDLE_DOT ||
    code === ASCII_SPACE ||
    code === IDEOGRAPHIC_SPACE
  );
};

const normalizeReading = (reading: string): string =>
  pipe(reading, Str.normalize("NFC"), Str.replaceAll("\r\n", "\n"), Str.trimStart);

const isValidReading = (reading: string): boolean => {
  const chars = codePointsOf(reading);
  return (
    inKeywordLenRange(chars.length) &&
    pipe(
      chars,
      Arr.every((ch) => isAllowedReadingChar(ch)),
    )
  );
};

/** @hime5 sarashina-equipment.hooks.lib.audio-prep.validated-bias */
export interface ValidatedBias {
  readonly keywords: readonly string[];
  readonly keywordReadings: readonly string[];
  readonly biasingThreshold: number;
}

const validateKeywords = (keywords: readonly string[]): Option.Option<string> => {
  if (keywords.length > MAX_KEYWORDS) {
    return Option.some(`Too many keywords: ${keywords.length} exceeds maximum ${MAX_KEYWORDS}`);
  }
  for (const keyword of keywords) {
    const len = codePointsOf(keyword).length;
    if (!inKeywordLenRange(len)) {
      return Option.some(
        `Keyword "${keyword}" must be ${SHORTEST_KEYWORD}..${MAX_KEYWORD_CODEPOINTS} code points (got ${len})`,
      );
    }
  }
  return Option.none();
};

const validateReadings = (
  readings: readonly string[],
  expectedCount: number,
): Option.Option<string> => {
  if (readings.length === EMPTY_SIZE) {
    return Option.none();
  }
  if (readings.length !== expectedCount) {
    return Option.some(
      `keyword_readings count (${readings.length}) must match keywords count (${expectedCount})`,
    );
  }
  for (const reading of readings) {
    if (!isValidReading(normalizeReading(reading))) {
      return Option.some(
        `Invalid keyword reading "${reading}": only fullwidth katakana, ー, ・, and spaces are allowed (${SHORTEST_KEYWORD}..${MAX_KEYWORD_CODEPOINTS} chars)`,
      );
    }
  }
  return Option.none();
};

/** @internal */
export const validateKeywordsAndReadings = (
  keywords: readonly string[],
  readings: readonly string[],
  threshold: number = DEFAULT_BIASING_THRESHOLD,
): Effect.Effect<ValidatedBias, SarashinaError> => {
  if (!Number.isFinite(threshold) || threshold <= EMPTY_SIZE || threshold > HIGHEST_THRESHOLD) {
    return Effect.fail(inputError(`biasing_threshold must be in (0, 1], got ${threshold}`));
  }
  const keywordIssue = validateKeywords(keywords);
  if (Option.isSome(keywordIssue)) {
    return Effect.fail(inputError(keywordIssue.value));
  }
  const readingIssue = validateReadings(readings, keywords.length);
  if (Option.isSome(readingIssue)) {
    return Effect.fail(inputError(readingIssue.value));
  }
  return Effect.succeed({
    keywords,
    keywordReadings: pipe(readings, Arr.map(normalizeReading)),
    biasingThreshold: threshold,
  });
};

/** @internal */
export const parseKeywordList = (raw: string): readonly string[] => parseLineEntries(raw, true);

const readKeywordFile = (
  label: string,
  fileOpt: Option.Option<string>,
): Effect.Effect<readonly string[], SarashinaError, FileSystem.FileSystem> =>
  Option.match(fileOpt, {
    onNone: () => Effect.succeed<readonly string[]>([]),
    onSome: (file) =>
      FileSystem.FileSystem.pipe(
        Effect.flatMap((fs) => fs.readFileString(file)),
        Effect.mapBoth({
          onFailure: (cause) => inputError(`Cannot read ${label} file ${file}: ${String(cause)}`),
          onSuccess: parseKeywordList,
        }),
      ),
  });

const readRepoCandidates = Effect.fn(function* readRepoCandidates(cwd: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const rootPkg = yield* fs
    .readFileString(path.join(cwd, PACKAGE_JSON_FILE))
    .pipe(Effect.tapError(Effect.logDebug), Effect.option);
  const pkgName = rootPkg.pipe(
    Option.flatMap(decodePackageName),
    Option.flatMap((pkg) => Option.fromUndefinedOr(pkg.name)),
  );
  const pluginEntries = yield* fs
    .readDirectory(path.join(cwd, "plugins"))
    .pipe(Effect.tapError(Effect.logDebug), Effect.option);
  return [...Option.toArray(pkgName), ...Option.getOrElse(pluginEntries, () => [])];
});

const normalizeKeywords = (keywords: readonly string[]): readonly string[] =>
  pipe(
    keywords,
    Arr.map(Str.trim),
    Arr.filter((keyword) => inKeywordLenRange(codePointsOf(keyword).length)),
    Arr.dedupe,
    Arr.take(MAX_KEYWORDS),
  );

/** @internal */
export const collectRepoKeywords = Effect.fn(function* collectRepoKeywords(
  cwd: string,
  extraKeywordsFile: Option.Option<string>,
  extraReadingsFile: Option.Option<string>,
) {
  const extraKeywords = yield* readKeywordFile("keywords", extraKeywordsFile);
  const extraReadings = yield* readKeywordFile("readings", extraReadingsFile);
  if (Arr.isReadonlyArrayNonEmpty(extraReadings)) {
    return { keywords: extraKeywords, readings: extraReadings };
  }
  const repoNames = yield* readRepoCandidates(cwd);
  return {
    keywords: normalizeKeywords([...extraKeywords, ...repoNames]),
    readings: [] as readonly string[],
  };
});

const readAndVerifyChunk = Effect.fn(function* readAndVerifyChunk(tempDir: string, name: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const bytes = yield* fs
    .readFile(path.join(tempDir, name))
    .pipe(Effect.mapError((cause) => inputError(`Cannot read chunk ${name}: ${String(cause)}`)));
  const checked = inspectWavHeader(bytes);
  if (!checked.valid) {
    return yield* inputError(`Generated chunk ${name} invalid: ${checked.reason}`);
  }
  return bytes;
});

const ffmpegWavArgs = (filePath: string, pattern: string): readonly string[] => [
  "-y",
  "-i",
  filePath,
  "-ac",
  String(REQUIRED_CHANNELS),
  "-ar",
  String(REQUIRED_SAMPLE_RATE),
  "-sample_fmt",
  "s16",
  "-f",
  "segment",
  "-segment_time",
  String(CHUNK_DURATION_SECONDS),
  "-reset_timestamps",
  "1",
  pattern,
];

const listWavChunks = Effect.fn(function* listWavChunks(tempDir: string) {
  const fs = yield* FileSystem.FileSystem;
  const files = yield* fs
    .readDirectory(tempDir)
    .pipe(Effect.mapError((cause) => inputError(`Cannot list audio chunks: ${String(cause)}`)));
  const wavFiles = pipe(
    files,
    Arr.filter(Str.endsWith(".wav")),
    Arr.sortWith((name) => name, Str.Order),
  );
  if (Arr.isReadonlyArrayEmpty(wavFiles)) {
    return yield* inputError("ffmpeg produced no WAV chunks");
  }
  return wavFiles;
});

const convertToChunks = Effect.fn(function* convertToChunks(filePath: string, reason: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const tempDir = yield* fs.makeTempDirectoryScoped({ prefix: "sarashina-asr-" });
  const args = ffmpegWavArgs(filePath, path.join(tempDir, "chunk_%03d.wav"));
  const exit = yield* spawner
    .exitCode(ChildProcess.make("ffmpeg", args))
    .pipe(
      Effect.mapError((cause) =>
        inputError(`ffmpeg is required to convert audio (${reason}): ${String(cause)}`),
      ),
    );
  if (exit !== EMPTY_SIZE) {
    return yield* inputError(`ffmpeg failed with exit code ${exit}`);
  }
  const wavFiles = yield* listWavChunks(tempDir);
  return yield* Effect.forEach(wavFiles, (name) => readAndVerifyChunk(tempDir, name), {
    concurrency: SEQUENTIAL,
  });
});

/** @internal */
export const prepareAudioChunks = Effect.fn(function* prepareAudioChunks(filePath: string) {
  const fs = yield* FileSystem.FileSystem;
  const original = yield* fs
    .readFile(filePath)
    .pipe(
      Effect.mapError((cause) =>
        inputError(`Cannot read audio file ${filePath}: ${String(cause)}`),
      ),
    );
  const info = inspectWavHeader(original);
  if (info.valid) {
    return [original] as readonly Uint8Array[];
  }
  return yield* convertToChunks(filePath, info.reason);
}, Effect.scoped);
