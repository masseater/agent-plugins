import { AutoConfig, AutoModel, AutoTokenizer, Tensor, env } from "@huggingface/transformers";
import { localDirectory } from "@r_masseater/node-repo/local-state";
import { Array as Arr, Effect, Schema, pipe } from "effect";

import { EmbeddingFailed } from "./embedding-failed.ts";
import { EmbeddingRpcs, Vectors } from "./rpcs.ts";

/** @hime5 cogload.related-skills.embeddings.handlers.model */
const MODEL = "onnx-community/embeddinggemma-2-ONNX";
/** @hime5 cogload.related-skills.embeddings.handlers.revision */
const REVISION = "daa72c51243991dfcaf9f9137d2c573d8f7790c0";
/** @hime5 cogload.related-skills.embeddings.handlers.tokenizing */
const TOKENIZING = { padding: true, truncation: true, max_length: 512 } as const;
/** @hime5 cogload.related-skills.embeddings.handlers.batch */
const BATCH = 8;
/** @hime5 cogload.related-skills.embeddings.handlers.text-only */
const TEXT_ONLY = { vision_config: false, audio_config: false } as const;

/** @hime5 cogload.related-skills.embeddings.handlers.output */
const Output = Schema.Struct({ sentence_embedding: Schema.instanceOf(Tensor) });

const decodeOutput = Schema.decodeUnknownEffect(Output);
const decodeVectors = Schema.decodeUnknownEffect(Vectors);

const failed = (cause: unknown): EmbeddingFailed =>
  EmbeddingFailed.make({ message: String(cause) });

const attempt = <Value>(run: () => Promise<Value>): Effect.Effect<Value, EmbeddingFailed> =>
  Effect.tryPromise({ try: run, catch: failed });

/** @hime5 cogload.related-skills.embeddings.handlers.loaded */
const loaded = Effect.gen(function* loading() {
  const cacheDir = yield* localDirectory({ owner: "cogload", name: "models" });
  Object.assign(env, { cacheDir });
  const config = yield* attempt(() => AutoConfig.from_pretrained(MODEL, { revision: REVISION }));
  Object.assign(config, TEXT_ONLY);
  const tokenizer = yield* attempt(() =>
    AutoTokenizer.from_pretrained(MODEL, { revision: REVISION }),
  );
  const model: (inputs: unknown) => Promise<unknown> = yield* attempt(() =>
    AutoModel.from_pretrained(MODEL, { config, device: "cpu", dtype: "q4", revision: REVISION }),
  );
  return (texts: readonly string[]): Effect.Effect<unknown, EmbeddingFailed> =>
    attempt(() => model(tokenizer([...texts], TOKENIZING)));
});

/**
 * @hime5 cogload.related-skills.embeddings.handlers.handlers
 * @internal
 */
export const handlers = EmbeddingRpcs.toLayer(
  Effect.gen(function* embedding() {
    const run = yield* loaded;
    const embed = Effect.fn(function* embed(texts: readonly string[]) {
      const output = yield* run(texts);
      const { sentence_embedding: tensor } = yield* decodeOutput(output);
      return yield* decodeVectors(tensor.tolist());
    }, Effect.mapError(failed));
    return EmbeddingRpcs.of({
      EmbedQuery: ({ query }) =>
        embed([`task: search result | query: ${query}`]).pipe(
          Effect.flatMap((vectors) => Effect.fromOption(Arr.head(vectors))),
          Effect.mapError(failed),
        ),
      EmbedDocuments: ({ documents }) => {
        const texts = pipe(
          documents,
          Arr.map(({ title, text }) => `title: ${title} | text: ${text}`),
        );
        return Effect.forEach(Arr.chunksOf(texts, BATCH), embed, { concurrency: 1 }).pipe(
          Effect.map(Arr.flatten),
        );
      },
    });
  }),
);
