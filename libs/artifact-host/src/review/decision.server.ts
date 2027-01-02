import { excerpt } from "@r_masseater/quinvaro";
import { searchKeyOf } from "@r_masseater/tarnivel/like";
import { and, countDistinct, eq } from "drizzle-orm";
import { Array as Arr, Effect, Option, String as Str, pipe } from "effect";

import { actorIdOf, enterAsMember, revisionFor } from "#/access/index.server.ts";
import type { Actor } from "#/access/index.server.ts";
import { REVIEW_DECISION } from "#/contract/index.ts";
import type { AnswerAskInput, DecideReviewInput } from "#/contract/index.ts";
import { newId } from "#/host/index.server.ts";
import type { Host, HostError } from "#/host/index.server.ts";
import { recordEvent, screened } from "#/inbox/index.server.ts";
import type { ScreenedText } from "#/inbox/index.server.ts";
import { FEEDBACK_STATUS, decisions, feedbackItems, nowIso, query } from "#/store/index.server.ts";
import type { Artifact, Database, Decision } from "#/store/index.server.ts";

import { isTrusted } from "./comment.server.ts";

/** @hime5 artifact-host.review.decision.review-key */
const REVIEW_KEY = "review";

/** @hime5 artifact-host.review.decision.preview-length */
const PREVIEW_LENGTH = 280;

/** @hime5 artifact-host.review.decision.no-threads */
const NO_THREADS = 0;

/** @hime5 artifact-host.review.decision.decision-place */
type DecisionPlace = Readonly<{ slug: string; revision: number }>;

type NewDecision = Pick<Decision, "chosenValue" | "kind" | "prompt" | "questionKey" | "rationale">;

/** @hime5 artifact-host.review.decision.recorded-decision */
type RecordedDecision = Readonly<{ artifact: Artifact; saved: Decision; verdict: ScreenedText }>;

const searchKeyFor = (
  { slug, title }: Artifact,
  { questionKey, prompt, chosenValue, rationale }: NewDecision,
): string =>
  searchKeyOf(pipe([slug, title, questionKey, prompt, chosenValue, rationale], Arr.join(" ")));

const recordDecision = Effect.fn(function* recordDecision(
  { slug, revision }: DecisionPlace,
  decision: NewDecision,
  actor: Actor,
): Effect.fn.Return<RecordedDecision, HostError, Database | Host> {
  const entrance = yield* enterAsMember(slug, actor);
  const { artifact } = entrance;
  const shown = yield* revisionFor(entrance, Option.some(revision));
  const words = pipe([decision.chosenValue, decision.rationale], Arr.join("\n"), Str.trim);
  const verdict = yield* screened(words, { trusted: isTrusted(entrance) });
  const id = yield* newId;
  const decidedAt = yield* nowIso;
  const saved = {
    ...decision,
    id,
    artifactId: artifact.id,
    revision: shown.number,
    revisionHash: shown.hash,
    searchKey: searchKeyFor(artifact, decision),
    injectionFlagged: verdict.injectionFlagged,
    decidedBy: actorIdOf(actor),
    decidedAt,
  };
  yield* query((db) => db.insert(decisions).values(saved));
  return { artifact, saved, verdict };
});

const safeText = (text: string, { preview }: ScreenedText): string =>
  pipe(
    Option.some(excerpt({ max: PREVIEW_LENGTH })(text)),
    Option.filter(() => preview !== ""),
    Option.getOrElse(() => ""),
  );

export const answerAsk = Effect.fn(function* answerAsk(
  { slug, revision, rationale = "", ...answer }: typeof AnswerAskInput.Type,
  actor: Actor,
): Effect.fn.Return<void, HostError, Database | Host> {
  const decision = { ...answer, rationale, kind: "ask" as const };
  const { artifact, saved, verdict } = yield* recordDecision({ slug, revision }, decision, actor);
  yield* recordEvent({
    artifact,
    actorId: saved.decidedBy,
    blocking: true,
    payload: {
      kind: "ask_answered",
      decisionId: saved.id,
      questionKey: saved.questionKey,
      sanitizedAnswer: safeText(saved.chosenValue, verdict),
      injectionFlagged: verdict.injectionFlagged,
      screened: verdict.screened,
    },
  });
});

const openThreads = ({ id }: Artifact): Effect.Effect<number, never, Database> =>
  query((db) =>
    db
      .select({ threads: countDistinct(feedbackItems.threadId) })
      .from(feedbackItems)
      .where(and(eq(feedbackItems.artifactId, id), eq(feedbackItems.status, FEEDBACK_STATUS.open))),
  ).pipe(
    Effect.map((rows) =>
      pipe(
        Arr.head(rows),
        Option.match({ onNone: () => NO_THREADS, onSome: ({ threads }) => threads }),
      ),
    ),
  );

export const decideReview = Effect.fn(function* decideReview(
  { slug, revision, decision, note = "" }: typeof DecideReviewInput.Type,
  actor: Actor,
): Effect.fn.Return<void, HostError, Database | Host> {
  const judged = {
    kind: "review" as const,
    questionKey: REVIEW_KEY,
    prompt: `Review of version ${revision}`,
    chosenValue: decision,
    rationale: note,
  };
  const { artifact, saved, verdict } = yield* recordDecision({ slug, revision }, judged, actor);
  const unresolvedCommentCount = yield* openThreads(artifact);
  yield* recordEvent({
    artifact,
    actorId: saved.decidedBy,
    blocking: decision === REVIEW_DECISION.sendFeedback,
    payload: {
      kind: "review_decided",
      decisionId: saved.id,
      decision,
      revision: saved.revision,
      revisionHash: saved.revisionHash,
      unresolvedCommentCount,
      sanitizedNotePreview: safeText(note, verdict),
      injectionFlagged: verdict.injectionFlagged,
      screened: verdict.screened,
    },
  });
});
