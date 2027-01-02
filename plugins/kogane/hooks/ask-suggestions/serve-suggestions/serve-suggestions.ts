import { Effect, Layer } from "effect";

import { KoganeRpcs, SuggestFailed } from "#hooks/ask-suggestions/api/index.ts";

import { indexLayer } from "./index-layer.ts";
import { WorkspaceIndex } from "./workspace-index.ts";

/**
 * @hime5 kogane.hooks-serve-suggestions-index.handlers
 * @internal
 */
export const handlers = KoganeRpcs.toLayer(
  Effect.gen(function* suggesting() {
    const index = yield* WorkspaceIndex;
    return KoganeRpcs.of({
      Suggest: ({ directory, prompt }) =>
        index.suggest(directory, prompt).pipe(
          Effect.uninterruptible,
          Effect.mapError((failure) => SuggestFailed.make({ message: String(failure) })),
        ),
    });
  }),
).pipe(Layer.provide(indexLayer));
