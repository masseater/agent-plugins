import { start } from "@r_masseater/node-repo/command";
import { Array as Arr, Console, Effect, Number as Num, Option, Order, Schema, pipe } from "effect";
import { Command, Flag } from "effect/cli";

import {
  cliError,
  failCli,
  parseLineEntries,
  readTextInput,
  requireApiKey,
} from "#/hooks/lib/cli-helpers.ts";
import { rerankDocuments } from "#/hooks/lib/sarashina.ts";
import type { RerankRequest } from "#/hooks/lib/schema.ts";
import { MAX_RERANK_CANDIDATES } from "#/hooks/lib/search-extract.ts";

/** @hime5 sarashina-equipment.rerank.version */
const VERSION = "0.0.0";
/** @hime5 sarashina-equipment.rerank.default-top */
const DEFAULT_TOP = 10;
/** @hime5 sarashina-equipment.rerank.one */
const ONE = 1;
/** @hime5 sarashina-equipment.rerank.json-space */
const JSON_SPACE = 2;
/** @hime5 sarashina-equipment.rerank.score-decimals */
const SCORE_DECIMALS = 4;

const encodeJson = Schema.encodeEffect(
  Schema.fromJsonString(Schema.Unknown, { space: JSON_SPACE }),
);

/** @hime5 sarashina-equipment.rerank.output-format */
const OUTPUT_FORMAT = { json: "json", markdown: "markdown" } as const;
type OutputFormat = (typeof OUTPUT_FORMAT)[keyof typeof OUTPUT_FORMAT];

/** @hime5 agent-plugins.plugins.sarashina-equipment.skills.rerank.scripts.rerank.scored-candidate */
interface ScoredCandidate {
  readonly index: number;
  readonly document: string;
  readonly score: number;
}

const byScoreDesc = Order.flip(Order.mapInput(Num.Order, (item: ScoredCandidate) => item.score));

const buildRerankRequest = (
  query: string,
  documents: Arr.NonEmptyReadonlyArray<string>,
  instruction: Option.Option<string>,
): Omit<RerankRequest, "model"> =>
  Option.match(instruction, {
    onNone: (): Omit<RerankRequest, "model"> => ({
      query,
      documents,
      task_type: "GENERAL_RETRIEVAL",
    }),
    onSome: (text): Omit<RerankRequest, "model"> => ({
      query,
      documents,
      task_type: "CUSTOMIZE",
      query_instruction: text,
    }),
  });

/** @hime5 agent-plugins.plugins.sarashina-equipment.skills.rerank.scripts.rerank.chunk-score-job */
interface ChunkScoreJob {
  readonly apiKey: Option.Option<string>;
  readonly query: string;
  readonly instruction: Option.Option<string>;
  readonly chunk: readonly string[];
  readonly offset: number;
}

const scoreChunk = Effect.fn(function* scoreChunk(job: ChunkScoreJob) {
  if (!Arr.isReadonlyArrayNonEmpty(job.chunk)) {
    return [] as readonly ScoredCandidate[];
  }
  const req = buildRerankRequest(job.query, job.chunk, job.instruction);
  const items = yield* rerankDocuments({ apiKey: job.apiKey }, req).pipe(
    Effect.mapError((cause) => cliError(cause.message)),
  );
  return pipe(
    items,
    Arr.flatMap((item) =>
      Option.match(Arr.get(job.chunk, item.documentId), {
        onNone: (): readonly ScoredCandidate[] => [],
        onSome: (doc) => [
          { index: job.offset + item.documentId, document: doc, score: item.score },
        ],
      }),
    ),
  );
});

const printResults = Effect.fn(function* printResults(
  top: readonly ScoredCandidate[],
  format: OutputFormat,
) {
  if (format === OUTPUT_FORMAT.json) {
    const out = yield* encodeJson(top).pipe(Effect.orDie);
    return yield* Console.log(out);
  }
  const lines = pipe(
    top,
    Arr.map(
      (item, idx) => `${idx + ONE}. (${item.score.toFixed(SCORE_DECIMALS)}) ${item.document}`,
    ),
    Arr.join("\n"),
  );
  return yield* Console.log(lines);
});

const runRerank = Effect.fn(function* runRerank(args: {
  readonly query: string;
  readonly instruction: Option.Option<string>;
  readonly top: number;
  readonly input: Option.Option<string>;
  readonly format: OutputFormat;
}) {
  const config = yield* requireApiKey;
  const raw = yield* readTextInput(args.input);
  const candidates = parseLineEntries(raw);
  if (!Arr.isReadonlyArrayNonEmpty(candidates)) {
    return yield* failCli("No candidate documents provided.");
  }
  const chunks = Arr.chunksOf(candidates, MAX_RERANK_CANDIDATES);
  const scoredChunks = yield* Effect.forEach(
    chunks,
    (chunk, idx) =>
      scoreChunk({
        apiKey: config.apiKey,
        query: args.query,
        instruction: args.instruction,
        chunk,
        offset: idx * MAX_RERANK_CANDIDATES,
      }),
    { concurrency: ONE },
  );
  const sorted = Arr.sort(Arr.flatten(scoredChunks), byScoreDesc);
  return yield* printResults(Arr.take(sorted, Num.max(ONE, args.top)), args.format);
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.skills.rerank.scripts.rerank.command */
const command = Command.make(
  "rerank",
  {
    query: Flag.String("query").pipe(Flag.withDescription("Query text")),
    instruction: Flag.String("instruction").pipe(
      Flag.withDescription("Custom Japanese ranking instruction (uses CUSTOMIZE)"),
      Flag.optional,
    ),
    top: Flag.Int("top").pipe(
      Flag.withDescription("Number of top items to output"),
      Flag.withDefault(DEFAULT_TOP),
    ),
    input: Flag.File("input", { mustExist: true }).pipe(
      Flag.withDescription("JSON array or newline-separated candidate file"),
      Flag.optional,
    ),
    format: Flag.Literals("format", [OUTPUT_FORMAT.json, OUTPUT_FORMAT.markdown]).pipe(
      Flag.withDescription("Output format"),
      Flag.withDefault(OUTPUT_FORMAT.markdown),
    ),
  },
  runRerank,
);

start({ version: VERSION }, { command });
