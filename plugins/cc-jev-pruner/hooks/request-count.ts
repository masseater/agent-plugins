import { Number as Num, Ref } from "./vendor/effect.js";
import type { Effect } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-request-count.none */
const NONE = 0;

/** @hime5 cc-jev-pruner.hooks-request-count.request-count */
export type RequestCount = Ref.Ref<number>;

export const makeRequestCount: Effect.Effect<RequestCount> = Ref.make(NONE);

export const counted = (count: RequestCount): Effect.Effect<void> =>
  Ref.update(count, Num.increment);
