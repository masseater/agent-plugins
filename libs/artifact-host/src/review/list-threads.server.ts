import { asc, eq } from "drizzle-orm";
import { Array as Arr, Effect, Struct, pipe, Record } from "effect";

import type { CommentThread } from "#/contract/index.ts";
import { FEEDBACK_STATUS, feedbackItems, query } from "#/store/index.server.ts";
import type { Artifact, Database, FeedbackItem } from "#/store/index.server.ts";

export const listComments = ({
  id,
}: Pick<Artifact, "id">): Effect.Effect<readonly FeedbackItem[], never, Database> =>
  query((db) =>
    db
      .select()
      .from(feedbackItems)
      .where(eq(feedbackItems.artifactId, id))
      .orderBy(asc(feedbackItems.seq)),
  );

type Thread = typeof CommentThread.Type;

const threadOf = (items: readonly [FeedbackItem, ...FeedbackItem[]]): Thread => {
  const { threadId, status, anchor } = Arr.headNonEmpty(items);
  const comments = pipe(
    items,
    Arr.map(
      Struct.pick([
        "id",
        "revision",
        "author",
        "authorKind",
        "body",
        "injectionFlagged",
        "sentToAi",
        "createdAt",
      ]),
    ),
  );
  const thread = { threadId, resolved: status === FEEDBACK_STATUS.resolved, comments };
  if (anchor === null) {
    return thread;
  }
  return { ...thread, anchor };
};

export const listThreads = (
  artifact: Pick<Artifact, "id">,
): Effect.Effect<readonly Thread[], never, Database> =>
  listComments(artifact).pipe(
    Effect.map((items) =>
      pipe(
        items,
        Arr.groupBy(({ threadId }) => threadId),
        Record.values,
        Arr.map(threadOf),
      ),
    ),
  );
