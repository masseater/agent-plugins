import {
  Array as Arr,
  Effect,
  FileSystem,
  Number as Num,
  Option,
  Order,
  Result,
  Schema,
  String as Str,
  pipe,
} from "effect";

import {
  LangSchema,
  MAX_RERANK_CANDIDATES,
  RERANK_TASK_TYPE,
  TranslateDirectionSchema,
  formatGuardCategories,
  guardText,
  isDisplayOn,
  listModels,
  loadConfig,
  parseLineEntries,
  rerankDocuments,
  setDisplayOn,
  translateMarkdown,
  translateText,
} from "#hooks/index.ts";
import type {
  EquipmentConfig,
  Lang,
  RerankRequest,
  SarashinaError,
  TranslateDirection,
  TranslateRequest,
  TranslateStyle,
} from "#hooks/index.ts";

import { DisplayActionSchema, OutputFormatSchema } from "./tools.ts";
import type {
  DisplayModeArgs,
  GuardCheckArgs,
  OutputFormat,
  RerankCandidatesArgs,
  TranslateMarkdownArgs,
} from "./tools.ts";

/** @hime5 sarashina-equipment.mcp-ops-text.number-base */
const NUMBER_BASE = 1;

/** @hime5 sarashina-equipment.mcp-ops-text.sequential */
const SEQUENTIAL = 1;

/** @hime5 sarashina-equipment.mcp-ops-text.unit-amount */
const UNIT_AMOUNT = 1;
/** @hime5 sarashina-equipment.mcp-ops-text.default-top */
const DEFAULT_TOP = 10;
/** @hime5 sarashina-equipment.mcp-ops-text.json-space */
const JSON_SPACE = 2;
/** @hime5 sarashina-equipment.mcp-ops-text.score-decimals */
const SCORE_DECIMALS = 4;
/** @hime5 sarashina-equipment.mcp-ops-text.http-unauthorized */
const HTTP_UNAUTHORIZED = 401;
/** @hime5 sarashina-equipment.mcp-ops-text.http-forbidden */
const HTTP_FORBIDDEN = 403;
/** @hime5 sarashina-equipment.mcp-ops-text.setup-guide */
const SETUP_GUIDE =
  "https://sarashina.ai の API Keys 画面で Secret Key（管理用の Tracking ID ではない）を発行し、`/plugin configure sarashina-equipment@masseater` で `sarashina_api_key` に設定してください。";

const encodeJson = Schema.encodeEffect(
  Schema.fromJsonString(Schema.Unknown, { space: JSON_SPACE }),
);

/** @internal */
export const requireConfig = Effect.fn(function* requireConfig() {
  const config = yield* loadConfig().pipe(Effect.mapError(String));
  if (Option.isNone(config.apiKey)) {
    return yield* Effect.fail(`Sarashina API キーが未設定です。${SETUP_GUIDE}`);
  }
  return config;
});

const describeAuthError = (error: SarashinaError): string => {
  if (Option.contains(error.status, HTTP_UNAUTHORIZED)) {
    return `認証失敗（401 Unauthorized）: Secret Key が無効です。Tracking ID を貼っていないか確認し、${SETUP_GUIDE}`;
  }
  if (Option.contains(error.status, HTTP_FORBIDDEN)) {
    return "接続拒否（403 Forbidden）: Sarashina API は日本国内 IP からのみ利用できます。VPN やプロキシを確認してください。";
  }
  return `Sarashina API 疎通確認に失敗しました: ${error.message}`;
};

/** @internal */
export const checkAuthOp = Effect.fn(function* checkAuthOp() {
  const config = yield* loadConfig().pipe(Effect.mapError(String));
  if (Option.isNone(config.apiKey)) {
    return `status: missing\n${SETUP_GUIDE}`;
  }
  const outcome = yield* Effect.result(listModels({ apiKey: config.apiKey }));
  if (Result.isFailure(outcome)) {
    const reason = describeAuthError(outcome.failure);
    return yield* Effect.fail(reason);
  }
  const models = outcome.success;
  return `status: ok\nmodels: ${models.length}\navailable: ${Arr.join(models, ", ")}`;
});

const formatDisplayStatus = (active: boolean, config: EquipmentConfig): string => {
  let keyState = "missing";
  if (Option.isSome(config.apiKey)) {
    keyState = "configured";
  }
  let modeLabel = "off";
  if (active) {
    modeLabel = "on";
  }
  return `mode: ${modeLabel}\nstyle: ${config.translateStyle}\napi_key: ${keyState}`;
};

const turnDisplayOn = Effect.fn(function* turnDisplayOn(session: string, config: EquipmentConfig) {
  yield* setDisplayOn(session, true).pipe(Effect.mapError(String));
  if (Option.isNone(config.apiKey)) {
    return `日本語表示モードを有効化しましたが、API キーが未設定です。${SETUP_GUIDE}`;
  }
  return `日本語表示モードを有効化しました（sarashina3.2-translate, style: ${config.translateStyle}）。`;
});

/** @internal */
export const displayModeOp = Effect.fn(function* displayModeOp(args: DisplayModeArgs) {
  const action = Option.getOrElse(
    Option.fromUndefinedOr(args.action),
    () => DisplayActionSchema.enums.on,
  );
  const config = yield* loadConfig().pipe(Effect.mapError(String));
  if (action === DisplayActionSchema.enums.off) {
    yield* setDisplayOn(args.session, false).pipe(Effect.mapError(String));
    return "日本語表示モードを無効化しました。";
  }
  if (action === DisplayActionSchema.enums.status) {
    const active = yield* isDisplayOn(args.session, config.enableDisplayTranslate).pipe(
      Effect.mapError(String),
    );
    return formatDisplayStatus(active, config);
  }
  return yield* turnDisplayOn(args.session, config);
});

const directionOf = (from: Lang, to: Lang): TranslateDirection => {
  if (from === LangSchema.enums.en && to === LangSchema.enums.ja) {
    return TranslateDirectionSchema.enums.enToJa;
  }
  return TranslateDirectionSchema.enums.jaToEn;
};

/** @hime5 sarashina-equipment.mcp-ops-text.translate-spec */
interface TranslateSpec {
  readonly text: string;
  readonly from: Lang;
  readonly to: Lang;
  readonly style: TranslateStyle;
}

const requestFor = (spec: TranslateSpec): TranslateRequest => {
  if (spec.to === LangSchema.enums.ja) {
    return { text: spec.text, source_lang: spec.from, target_lang: spec.to, style: spec.style };
  }
  return { text: spec.text, source_lang: spec.from, target_lang: spec.to };
};

const emitTranslatedText = Effect.fn(function* emitTranslatedText(
  outputPath: Option.Option<string>,
  text: string,
  failed: readonly string[],
) {
  const fs = yield* FileSystem.FileSystem;
  if (Option.isSome(outputPath)) {
    yield* fs
      .writeFileString(outputPath.value, text)
      .pipe(Effect.mapError((cause) => `出力ファイルの書き込みに失敗しました: ${String(cause)}`));
  }
  if (Arr.isReadonlyArrayNonEmpty(failed)) {
    const lines = pipe(
      failed,
      Arr.map((line) => `untranslated: ${line}`),
      Arr.join("\n"),
    );
    return yield* Effect.fail(`一部行の翻訳に失敗しました:\n${lines}`);
  }
  return Option.match(outputPath, {
    onNone: () => text,
    onSome: (file) => `翻訳結果を ${file} へ書き込みました。`,
  });
});

/** @internal */
export const translateMarkdownOp = Effect.fn(function* translateMarkdownOp(
  args: TranslateMarkdownArgs,
) {
  const from = Option.getOrElse(Option.fromUndefinedOr(args.from), () => LangSchema.enums.en);
  const to = Option.getOrElse(Option.fromUndefinedOr(args.to), () => LangSchema.enums.ja);
  if (from === to) {
    return yield* Effect.fail("翻訳元言語と翻訳先言語は異なる値（en / ja）を指定してください。");
  }
  const config = yield* requireConfig();
  const fs = yield* FileSystem.FileSystem;
  const source = yield* fs
    .readFileString(args.inputPath)
    .pipe(Effect.mapError((cause) => `入力ファイルを読み込めません: ${String(cause)}`));
  const style = Option.getOrElse(Option.fromUndefinedOr(args.style), () => config.translateStyle);
  const rendered = yield* translateMarkdown(
    source,
    { initialFence: Option.none(), direction: directionOf(from, to) },
    (text) => translateText({ apiKey: config.apiKey }, requestFor({ text, from, to, style })),
  );
  return yield* emitTranslatedText(
    Option.fromUndefinedOr(args.outputPath),
    rendered.text,
    rendered.failed,
  );
});

/** @hime5 sarashina-equipment.mcp-ops-text.scored-candidate */
interface ScoredCandidate {
  readonly index: number;
  readonly document: string;
  readonly score: number;
}

const byScoreDesc = Order.flip(Order.mapInput(Num.Order, (item: ScoredCandidate) => item.score));

const buildRerankRequest = (
  query: string,
  instruction: Option.Option<string>,
  documents: Arr.NonEmptyReadonlyArray<string>,
): Omit<RerankRequest, "model"> =>
  Option.match(instruction, {
    onNone: (): Omit<RerankRequest, "model"> => ({
      query,
      documents,
      task_type: RERANK_TASK_TYPE.generalRetrieval,
    }),
    onSome: (text): Omit<RerankRequest, "model"> => ({
      query,
      documents,
      task_type: RERANK_TASK_TYPE.customize,
      query_instruction: text,
    }),
  });

/** @hime5 sarashina-equipment.mcp-ops-text.chunk-score-job */
interface ChunkScoreJob {
  readonly apiKey: Option.Option<string>;
  readonly query: string;
  readonly instruction: Option.Option<string>;
  readonly chunk: Arr.NonEmptyReadonlyArray<string>;
  readonly offset: number;
}

const scoreChunk = Effect.fn(function* scoreChunk(job: ChunkScoreJob) {
  const ranked = yield* rerankDocuments(
    { apiKey: job.apiKey },
    buildRerankRequest(job.query, job.instruction, job.chunk),
  ).pipe(Effect.mapError((cause) => cause.message));
  return pipe(
    ranked,
    Arr.flatMap((item) =>
      Option.match(Arr.get(job.chunk, item.documentId), {
        onNone: (): readonly ScoredCandidate[] => [],
        onSome: (doc): readonly ScoredCandidate[] => [
          { index: job.offset + item.documentId, document: doc, score: item.score },
        ],
      }),
    ),
  );
});

const loadCandidates = Effect.fn(function* loadCandidates(args: RerankCandidatesArgs) {
  const inline = Option.fromUndefinedOr(args.candidates);
  if (Option.isSome(inline)) {
    return pipe(inline.value, Arr.map(Str.trim), Arr.filter(Str.isNonEmpty));
  }
  const inputPath = Option.fromUndefinedOr(args.inputPath);
  if (Option.isNone(inputPath)) {
    return [];
  }
  const fs = yield* FileSystem.FileSystem;
  const raw = yield* fs
    .readFileString(inputPath.value)
    .pipe(Effect.mapError((cause) => `候補ファイルを読み込めません: ${String(cause)}`));
  return parseLineEntries(raw);
});

const formatRerankOutput = Effect.fn(function* formatRerankOutput(
  top: readonly ScoredCandidate[],
  format: OutputFormat,
) {
  if (format === OutputFormatSchema.enums.json) {
    return yield* encodeJson(top).pipe(Effect.orDie);
  }
  return pipe(
    top,
    Arr.map(
      (item, idx) =>
        `${idx + NUMBER_BASE}. (${item.score.toFixed(SCORE_DECIMALS)}) ${item.document}`,
    ),
    Arr.join("\n"),
  );
});

/** @internal */
export const rerankCandidatesOp = Effect.fn(function* rerankCandidatesOp(
  args: RerankCandidatesArgs,
) {
  const config = yield* requireConfig();
  const candidates = yield* loadCandidates(args);
  if (!Arr.isReadonlyArrayNonEmpty(candidates)) {
    return yield* Effect.fail("候補文書が空です。candidates または inputPath を指定してください。");
  }
  const instruction = Option.fromUndefinedOr(args.instruction);
  const scoredChunks = yield* Effect.forEach(
    Arr.chunksOf(candidates, MAX_RERANK_CANDIDATES),
    (chunk, idx) =>
      scoreChunk({
        apiKey: config.apiKey,
        query: args.query,
        instruction,
        chunk,
        offset: idx * MAX_RERANK_CANDIDATES,
      }),
    { concurrency: SEQUENTIAL },
  );
  const topN = Num.max(
    UNIT_AMOUNT,
    Option.getOrElse(Option.fromUndefinedOr(args.top), () => DEFAULT_TOP),
  );
  const format = Option.getOrElse(
    Option.fromUndefinedOr(args.format),
    () => OutputFormatSchema.enums.markdown,
  );
  const sorted = Arr.sortWith(Arr.flatten(scoredChunks), (item) => item, byScoreDesc);
  return yield* formatRerankOutput(Arr.take(sorted, topN), format);
});

const loadGuardText = Effect.fn(function* loadGuardText(args: GuardCheckArgs) {
  const inline = Option.fromUndefinedOr(args.text);
  if (Option.isSome(inline)) {
    return inline.value;
  }
  const filePath = Option.fromUndefinedOr(args.filePath);
  if (Option.isNone(filePath)) {
    return "";
  }
  const fs = yield* FileSystem.FileSystem;
  return yield* fs
    .readFileString(filePath.value)
    .pipe(Effect.mapError((cause) => `検査対象ファイルを読み込めません: ${String(cause)}`));
});

/** @internal */
export const guardCheckOp = Effect.fn(function* guardCheckOp(args: GuardCheckArgs) {
  const config = yield* requireConfig();
  const text = yield* loadGuardText(args);
  if (Str.isEmpty(Str.trim(text))) {
    return yield* Effect.fail(
      "検査対象のテキストが空です。text または filePath を指定してください。",
    );
  }
  const verdict = yield* guardText({ apiKey: config.apiKey }, text).pipe(
    Effect.mapError((cause) => cause.message),
  );
  if (verdict.status === "safe") {
    return "安全";
  }
  return yield* Effect.fail(`有害: ${formatGuardCategories(verdict.categories)}`);
});
