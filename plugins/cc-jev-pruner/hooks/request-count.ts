import { Number as Num, Ref } from "./vendor/effect.js";
import type { Effect } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-request-count.initial-count */
const INITIAL_COUNT = 0;

/** @hime5 cc-jev-pruner.hooks-request-count.request-count */
export type RequestCount = Ref.Ref<number>;

export const makeRequestCount: Effect.Effect<RequestCount> = Ref.make(INITIAL_COUNT);

export const counted = (count: RequestCount): Effect.Effect<void> =>
  Ref.update(count, Num.increment);
