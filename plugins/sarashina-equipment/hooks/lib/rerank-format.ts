import { addContext } from "@r_masseater/agent-effect-plugins";
import { Array as Arr, Duration, Effect, Option, pipe } from "effect";
import type { HttpClient } from "effect/http";

import { rerankDocuments } from "./sarashina.ts";
import type { SarashinaCallOptions } from "./sarashina.ts";
import { RERANK_TASK_TYPE } from "./schema.ts";
import type { SarashinaError } from "./schema.ts";

type RerankHookEvent = Extract<
  Parameters<typeof addContext>[0],
  "UserPromptSubmit" | "PostToolUse"
>;

interface RerankContextOptions<Item, EventName extends RerankHookEvent> {
  readonly call: SarashinaCallOptions;
  readonly query: string;
  readonly instruction: string;
  readonly items: readonly Item[];
  readonly documents: Arr.NonEmptyReadonlyArray<string>;
  readonly limit: number;
  readonly eventName: EventName;
  readonly format: (picked: readonly Item[]) => string;
}

/** @internal */
export const rerankToContext = Effect.fn(function* rerankToContext<
  Item,
  EventName extends RerankHookEvent,
>(
  options: RerankContextOptions<Item, EventName>,
): Effect.fn.Return<
  | { readonly hookSpecificOutput?: never }
  | {
      readonly hookSpecificOutput: {
        readonly hookEventName: EventName;
        readonly additionalContext: string;
      };
    },
  SarashinaError,
  HttpClient.HttpClient
> {
  const ranked = yield* rerankDocuments(options.call, {
    query: options.query,
    documents: options.documents,
    task_type: RERANK_TASK_TYPE.customize,
    query_instruction: options.instruction,
  });
  const picked = pipe(
    ranked,
    Arr.take(options.limit),
    Arr.flatMap((entry) => Option.toArray(Arr.get(options.items, entry.documentId))),
  );
  if (Arr.isReadonlyArrayEmpty(picked)) {
    return {};
  }
  return addContext(options.eventName, options.format(picked));
});

/** @internal */
export const failOpenWithTimeout = <Value, Failure, Requirements>(
  effect: Effect.Effect<Value, Failure, Requirements>,
  timeoutSeconds: number,
): Effect.Effect<Value | Record<string, never>, never, Requirements> =>
  effect.pipe(
    Effect.timeout(Duration.seconds(timeoutSeconds)),
    Effect.orElseSucceed(() => ({})),
  );
