import { fitHistory } from "@r_masseater/agent-effect-plugins-kit/history";
import { Array as Arr, Effect } from "effect";

/** @hime5 cc-jev-teacher.hooks-lib-session-history.limits */
const LIMITS = { maxTokens: 25_000, recent: 6 };

/** @hime5 cc-jev-teacher.hooks-lib-session-history.parts */
const PARTS = 10;

/** @hime5 cc-jev-teacher.hooks-lib-session-history.start-offset */
const START_OFFSET = 0;

type Fitted = ReturnType<typeof fitHistory>;

export const sessionHistory = (messages: Parameters<typeof fitHistory>[0]): Fitted => {
  const step = Math.ceil(messages.length / PARTS);
  const fittedFrom = (start: number): Fitted =>
    fitHistory(Arr.drop(messages, start), LIMITS).pipe(
      Effect.catchIf(
        () => messages.length - start > LIMITS.recent,
        () => Effect.suspend(() => fittedFrom(start + step)),
      ),
    );
  return fittedFrom(START_OFFSET);
};
