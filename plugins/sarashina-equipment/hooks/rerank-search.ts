import { defineHook, runHook } from "@r_masseater/agent-effect-plugins";
import { Array as Arr, Duration, Effect, Option, String as Str, pipe } from "effect";

import {
  MAX_RERANK_CANDIDATES,
  MIN_RERANK_CANDIDATES,
  TOP_RERANK_RESULTS,
  candidateLine,
  extractSearchCandidates,
  extractSearchQuery,
  failOpenWithTimeout,
  loadConfig,
  readLatestUserPrompt,
  rerankInstructionFor,
  rerankToContext,
} from "./lib/index.ts";
import type { SearchCandidate } from "./lib/index.ts";

/** @hime5 sarashina-equipment.hooks.rerank-search.timeout-seconds */
const TIMEOUT_SECONDS = 4;
/** @hime5 sarashina-equipment.hooks.rerank-search.number-base */
const NUMBER_BASE = 1;

const formatRanking = (toolName: string, picked: readonly SearchCandidate[]): string => {
  const lines = pipe(
    picked,
    Arr.map((item, idx) => `${idx + NUMBER_BASE}. ${item.title}`),
  );
  return Arr.join(
    [`sarashina-equipment (${toolName} 候補の関連度順・上位 ${picked.length} 件):`, ...lines],
    "\n",
  );
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.rerank-search.rerank-search-input */
interface RerankSearchInput {
  readonly toolName: string;
  readonly toolInput: unknown;
  readonly toolResponse: unknown;
  readonly transcriptPath: string;
}

const buildQuery = Effect.fn(function* buildQuery(input: RerankSearchInput) {
  const toolQuery = extractSearchQuery(input.toolName, input.toolInput);
  const userPrompt = yield* readLatestUserPrompt(input.transcriptPath);
  return pipe([toolQuery, userPrompt], Arr.filter(Str.isNonEmpty), Arr.join("\n"));
});

const rerankToolOutput = Effect.fn(function* rerankToolOutput(
  input: RerankSearchInput,
  apiKey: Option.Option<string>,
) {
  const allCandidates = extractSearchCandidates(input.toolName, input.toolResponse);
  if (allCandidates.length < MIN_RERANK_CANDIDATES) {
    return {};
  }
  const candidates = Arr.take(allCandidates, MAX_RERANK_CANDIDATES);
  const docs = pipe(candidates, Arr.map(candidateLine));
  const query = yield* buildQuery(input);
  if (!Arr.isReadonlyArrayNonEmpty(docs) || Str.isEmpty(query)) {
    return {};
  }
  return yield* rerankToContext({
    call: { apiKey, timeout: Duration.seconds(TIMEOUT_SECONDS) },
    query,
    instruction: rerankInstructionFor(input.toolName),
    items: candidates,
    documents: docs,
    limit: TOP_RERANK_RESULTS,
    eventName: "PostToolUse",
    format: (picked) => formatRanking(input.toolName, picked),
  });
});

/**
 * @hime5 sarashina-equipment.hooks.rerank-search.rerank-search
 * @internal
 */
export const rerankSearch = defineHook({
  entry: import.meta.url,
  on: {
    PostToolUse: {
      matcher: String.raw`^(Grep|Glob|WebSearch)$`,
    },
  },
  run: (input) =>
    failOpenWithTimeout(
      Effect.gen(function* reranking() {
        const config = yield* loadConfig();
        if (!config.enableSearchRerank || Option.isNone(config.apiKey)) {
          return {};
        }
        return yield* rerankToolOutput(
          {
            toolName: input.tool_name,
            toolInput: input.tool_input,
            toolResponse: input.tool_response,
            transcriptPath: input.transcript_path,
          },
          config.apiKey,
        );
      }),
      TIMEOUT_SECONDS,
    ),
});

if (import.meta.main) {
  runHook(rerankSearch, "sarashina-equipment");
}
