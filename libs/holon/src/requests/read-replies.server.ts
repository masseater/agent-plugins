import { eq } from "drizzle-orm";
import { Effect, Option } from "effect";

import { ROLE_KIND } from "#/contract/index.ts";
import type { ReadRepliesInput, ReadRepliesOutput } from "#/contract/index.ts";
import { requests } from "#/store/index.server.ts";

import { callerOf } from "./caller.server.ts";
import { currentOf } from "./current.server.ts";
import { cursorAt, unreadIn } from "./unread.server.ts";
import { fullViewsOf, previewsOf } from "./view.server.ts";

export const readReplies = Effect.fn(function* readReplies({
  as,
  id,
  after,
}: typeof ReadRepliesInput.Type) {
  yield* callerOf(as, ROLE_KIND.director);
  const mailbox = { member: as, cursor: "repliesSeq" } as const;
  return yield* Option.match(Option.fromUndefinedOr(id), {
    onNone: Effect.fn(function* onNone() {
      const unread = yield* unreadIn({ ...mailbox, addressed: eq(requests.director, as) }, after);
      const { ids, entries, last, more } = unread;
      return { requests: yield* previewsOf(ids, entries), last, more };
    }),
    onSome: Effect.fn(function* onSome(one) {
      yield* currentOf(one);
      const last = yield* cursorAt(mailbox, after);
      return { requests: yield* fullViewsOf([one]), last, more: false };
    }),
  }) satisfies Effect.Effect<typeof ReadRepliesOutput.Type, unknown, unknown>;
});
