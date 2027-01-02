import { defineHook, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import {
  Array as Arr,
  Duration,
  Effect,
  Layer,
  Number as Num,
  Option,
  Order,
  String as Str,
  pipe,
} from "effect";
import { Digest } from "effect/crypto";

import {
  EmbeddingTaskTypeSchema,
  cosineSimilarity,
  embedText,
  failOpenWithTimeout,
  findProjectRoot,
  loadConfig,
  readVectorsForRoot,
  rerankToContext,
  truncateVector,
  vectorsStore,
} from "./lib/index.ts";
import type { StoredVector } from "./lib/index.ts";

/** @hime5 sarashina-equipment.hooks.prompt-context.timeout-seconds */
const TIMEOUT_SECONDS = 3;
/** @hime5 sarashina-equipment.hooks.prompt-context.coarse-limit */
const COARSE_LIMIT = 20;
/** @hime5 sarashina-equipment.hooks.prompt-context.final-limit */
const FINAL_LIMIT = 5;
/** @hime5 sarashina-equipment.hooks.prompt-context.instruction */
const INSTRUCTION =
  "依頼の実装や調査で最初に参照すべき既存ワークスペースと依存パッケージを優先する";

const byScoreDesc = Order.flip(
  Order.mapInput(Num.Order, (item: { readonly score: number }) => item.score),
);

const formatSuggestions = (items: readonly StoredVector[]): string => {
  const lines = pipe(
    items,
    Arr.map((item) => `- ${item.name} (${item.kind}, ${item.directory}): ${item.description}`),
  );
  return Arr.join(
    [
      "sarashina-equipment: このプロンプトに関連しそうな既存ワークスペース・依存パッケージ:",
      ...lines,
    ],
    "\n",
  );
};

const selectRoughCandidates = (
  cached: readonly StoredVector[],
  queryVec: readonly number[],
): readonly StoredVector[] =>
  pipe(
    cached,
    Arr.map((row) => ({ row, score: cosineSimilarity(queryVec, row.vector) })),
    Arr.sortWith((item) => item, byScoreDesc),
    Arr.take(COARSE_LIMIT),
    Arr.map((item) => item.row),
  );

const rerankCached = Effect.fn(function* rerankCached(
  cached: readonly StoredVector[],
  prompt: string,
  apiKey: Option.Option<string>,
) {
  const call = { apiKey, timeout: Duration.seconds(TIMEOUT_SECONDS) };
  const embedded = yield* embedText(call, prompt, EmbeddingTaskTypeSchema.enums.retrievalQuery);
  const rough = selectRoughCandidates(cached, truncateVector(embedded));
  const docs = pipe(
    rough,
    Arr.map((row) => `${row.name} (${row.kind}, ${row.directory})\n${row.description}`),
  );
  if (!Arr.isReadonlyArrayNonEmpty(docs)) {
    return {};
  }
  return yield* rerankToContext({
    call,
    query: prompt,
    instruction: INSTRUCTION,
    items: rough,
    documents: docs,
    limit: FINAL_LIMIT,
    eventName: "UserPromptSubmit",
    format: formatSuggestions,
  });
});

const suggestForPrompt = Effect.fn(function* suggestForPrompt(
  cwd: string,
  prompt: string,
  apiKey: Option.Option<string>,
) {
  const root = yield* findProjectRoot(cwd);
  const cached = yield* readVectorsForRoot(root);
  if (Arr.isReadonlyArrayEmpty(cached)) {
    return {};
  }
  return yield* rerankCached(cached, prompt, apiKey);
});

/**
 * @hime5 sarashina-equipment.hooks.prompt-context.prompt-context
 * @internal
 */
export const promptContext = defineHook({
  entry: import.meta.url,
  on: { UserPromptSubmit: {} },
  run: (input) =>
    failOpenWithTimeout(
      Effect.gen(function* suggestContext() {
        const config = yield* loadConfig();
        const prompt = Str.trim(input.prompt);
        if (!config.enableContextInject || Option.isNone(config.apiKey) || Str.isEmpty(prompt)) {
          return {};
        }
        return yield* suggestForPrompt(input.cwd, prompt, config.apiKey);
      }),
      TIMEOUT_SECONDS,
    ),
});

if (import.meta.main) {
  runHookWithServices(promptContext, {
    serviceName: "sarashina-equipment",
    services: Layer.mergeAll(Digest.layerWebCrypto, vectorsStore),
  });
}
