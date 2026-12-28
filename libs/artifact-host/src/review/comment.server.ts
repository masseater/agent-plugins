import { and, asc, eq } from "drizzle-orm";
import { Array as Arr, Effect, Option, Record, Struct, pipe } from "effect";

import { ROLE, actorIdOf, enterAsMember, revisionFor } from "#/access/index.server.ts";
import type { Actor, Entrance } from "#/access/index.server.ts";
import { AuthorKind } from "#/contract/index.ts";
import type { CommentInput, CommentThread, ReplyInput, ResolveInput } from "#/contract/index.ts";
import { missing, newId } from "#/host/index.server.ts";
import type { Host, HostError } from "#/host/index.server.ts";
import { recordEvent, screened } from "#/inbox/index.server.ts";
import type { ScreenedText } from "#/inbox/index.server.ts";
import { feedbackItems, nowIso, query } from "#/store/index.server.ts";
import type { Artifact, Database, FeedbackItem } from "#/store/index.server.ts";

type Thread = typeof CommentThread.Type;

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
  const thread = { threadId, resolved: status === "resolved", comments };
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

const requireThread = (
  { id }: Artifact,
  threadId: string,
): Effect.Effect<FeedbackItem, HostError, Database> =>
  query((db) =>
    db
      .select()
      .from(feedbackItems)
      .where(and(eq(feedbackItems.artifactId, id), eq(feedbackItems.threadId, threadId)))
      .orderBy(asc(feedbackItems.seq)),
  ).pipe(
    Effect.flatMap((items) => Effect.fromOption(Arr.head(items))),
    Effect.mapError(missing),
  );

export const setResolved = (
  { slug, threadId, resolved }: typeof ResolveInput.Type,
  actor: Actor,
): Effect.Effect<void, HostError, Database | Host> =>
  Effect.gen(function* resolve() {
    const { artifact } = yield* enterAsMember(slug, actor);
    yield* requireThread(artifact, threadId);
    const status = pipe(
      Option.some("resolved" as const),
      Option.filter(() => resolved),
      Option.getOrElse(() => "open" as const),
    );
    yield* query((db) =>
      db
        .update(feedbackItems)
        .set({ status })
        .where(
          and(eq(feedbackItems.artifactId, artifact.id), eq(feedbackItems.threadId, threadId)),
        ),
    );
  });

export const isTrusted = ({ actor, role }: Entrance): boolean =>
  actor.kind === "token" || role === ROLE.owner;

const authorKindOf = ({ kind }: Actor): FeedbackItem["authorKind"] => {
  if (kind === "token") {
    return AuthorKind.enums.agent;
  }
  return AuthorKind.enums.person;
};

/** @hime5 artifact-host.review.comment.new-comment */
type NewComment = Readonly<{
  artifact: Artifact;
  item: Omit<FeedbackItem, "seq">;
  verdict: ScreenedText;
}>;

const announceComment = ({
  artifact,
  item: { id, threadId, anchor, author, sentToAi },
  verdict: { preview, ...verdict },
}: NewComment): Effect.Effect<void, never, Database | Host> => {
  const place = pipe(
    Option.fromNullishOr(anchor),
    Option.match({ onNone: () => ({}), onSome: (found) => ({ anchor: found }) }),
  );
  return recordEvent({
    artifact,
    actorId: author,
    blocking: sentToAi,
    payload: {
      kind: "comment_added",
      commentId: id,
      threadId,
      sentToAi,
      sanitizedPreview: preview,
      ...place,
      ...verdict,
    },
  });
};

const saveComment = (comment: NewComment): Effect.Effect<void, never, Database | Host> =>
  query((db) => db.insert(feedbackItems).values(comment.item)).pipe(
    Effect.andThen(announceComment(comment)),
  );

const placeOf = (
  artifact: Artifact,
  { threadId, anchor }: Pick<typeof CommentInput.Type, "anchor" | "threadId">,
  id: string,
): Effect.Effect<Pick<FeedbackItem, "anchor" | "threadId">, HostError, Database> =>
  Option.match(Option.fromNullishOr(threadId), {
    onNone: () =>
      Effect.succeed({ threadId: id, anchor: Option.getOrNull(Option.fromNullishOr(anchor)) }),
    onSome: (known) =>
      requireThread(artifact, known).pipe(Effect.map(Struct.pick(["anchor", "threadId"]))),
  });

export const addComment = (
  { slug, revision, body, sendToAi = false, consumerId, ...place }: typeof CommentInput.Type,
  actor: Actor,
): Effect.Effect<Pick<FeedbackItem, "id" | "threadId">, HostError, Database | Host> =>
  Effect.gen(function* comment() {
    const entrance = yield* enterAsMember(slug, actor);
    const { artifact } = entrance;
    const shown = yield* revisionFor(entrance, Option.fromNullishOr(revision));
    const id = yield* newId;
    const { threadId, anchor } = yield* placeOf(artifact, place, id);
    const createdAt = yield* nowIso;
    const verdict = yield* screened(body, { trusted: isTrusted(entrance) });
    const item = {
      id,
      threadId,
      anchor,
      artifactId: artifact.id,
      revision: shown.number,
      authorKind: authorKindOf(actor),
      author: consumerId ?? actorIdOf(actor),
      body,
      injectionFlagged: verdict.injectionFlagged,
      sentToAi: sendToAi,
      status: "open" as const,
      createdAt,
    };
    yield* saveComment({ artifact, item, verdict });
    return { id, threadId };
  });

export const reply = (
  { slug, threadId, body, resolved, ...consumer }: typeof ReplyInput.Type,
  actor: Actor,
): Effect.Effect<void, HostError, Database | Host> =>
  Effect.gen(function* answerThread() {
    if (typeof body === "string") {
      yield* addComment({ slug, threadId, body, ...consumer }, actor);
    }
    if (typeof resolved === "boolean") {
      yield* setResolved({ slug, threadId, resolved }, actor);
    }
  });
