import { Schema } from "effect";

import { ArtifactSlug, ShortName } from "./artifact.ts";

/** @hime5 artifact-host.contract.feedback.ask-option */
const AskOption = Schema.Struct({
  value: Schema.NonEmptyString,
  label: Schema.NonEmptyString,
  description: Schema.optionalKey(Schema.String),
});

/** @hime5 artifact-host.contract.feedback.anchor-limit */
const ANCHOR_LIMIT = 262_144;

/** @hime5 artifact-host.contract.feedback.written */
const Written = Schema.String.check(Schema.isMaxLength(ANCHOR_LIMIT));

/** @hime5 artifact-host.contract.feedback.filled */
const Filled = Written.check(Schema.isNonEmpty());

/**
 * @hime5 artifact-host.contract.feedback.feedback-anchor
 * @stability experimental
 */
export const FeedbackAnchor = Schema.Union([
  Schema.Struct({
    kind: Schema.Literal("text"),
    targetPath: Schema.optionalKey(Filled),
    quote: Filled,
    selector: Schema.optionalKey(Filled),
  }),
  Schema.Struct({
    kind: Schema.Literal("element"),
    targetPath: Schema.optionalKey(Filled),
    selector: Filled,
    tagName: Filled,
    accessibleLabel: Schema.optionalKey(Written),
  }),
  Schema.Struct({
    kind: Schema.Literal("file"),
    targetPath: Filled,
    pageNumber: Schema.optionalKey(Schema.Finite),
  }),
]);

/**
 * @hime5 artifact-host.contract.feedback.ask-card-spec
 * @stability experimental
 */
export const AskCardSpec = Schema.Struct({
  questionKey: Schema.NonEmptyString,
  prompt: Schema.NonEmptyString,
  options: Schema.NonEmptyArray(AskOption),
  allowFreeText: Schema.optionalKey(Schema.Boolean),
});

/**
 * @hime5 artifact-host.contract.feedback.review-decision
 * @stability experimental
 */
export const ReviewDecision = Schema.Literals(["approve", "approve_with_notes", "send_feedback"]);

/**
 * @hime5 artifact-host.contract.feedback.decision-record
 * @stability experimental
 */
export const DecisionRecord = Schema.Struct({
  decisionId: Schema.NonEmptyString,
  kind: Schema.Literals(["ask", "review"]),
  artifactSlug: ArtifactSlug,
  revision: Schema.Finite,
  revisionHash: Schema.NonEmptyString,
  questionKey: Schema.NonEmptyString,
  prompt: Schema.String,
  chosenValue: Schema.NonEmptyString,
  rationale: Schema.String,
  injectionFlagged: Schema.Boolean,
  decidedBy: Schema.NonEmptyString,
  decidedAt: Schema.NonEmptyString,
});

/** @hime5 artifact-host.contract.feedback.body-limit */
const BODY_LIMIT = 8000;

/** @hime5 artifact-host.contract.feedback.body */
const Body = Schema.NonEmptyString.check(Schema.isMaxLength(BODY_LIMIT));

/** @hime5 artifact-host.contract.feedback.consumer */
const consumer = { consumerId: Schema.optionalKey(Filled) };

/**
 * @hime5 artifact-host.contract.feedback.comment-input
 * @stability experimental
 */
export const CommentInput = Schema.Struct({
  slug: ArtifactSlug,
  body: Body,
  revision: Schema.optionalKey(Schema.Finite),
  threadId: Schema.optionalKey(Filled),
  anchor: Schema.optionalKey(FeedbackAnchor),
  sendToAi: Schema.optionalKey(Schema.Boolean),
  ...consumer,
});

/**
 * @hime5 artifact-host.contract.feedback.resolve-input
 * @stability experimental
 */
export const ResolveInput = Schema.Struct({
  slug: ArtifactSlug,
  threadId: Filled,
  resolved: Schema.Boolean,
});

/**
 * @hime5 artifact-host.contract.feedback.reply-input
 * @stability experimental
 */
export const ReplyInput = Schema.Struct({
  slug: ArtifactSlug,
  threadId: Filled,
  body: Schema.optionalKey(Body),
  resolved: Schema.optionalKey(Schema.Boolean),
  ...consumer,
});

/**
 * @hime5 artifact-host.contract.feedback.answer-ask-input
 * @stability experimental
 */
export const AnswerAskInput = Schema.Struct({
  slug: ArtifactSlug,
  revision: Schema.Finite,
  questionKey: ShortName,
  prompt: Body,
  chosenValue: Body,
  rationale: Schema.optionalKey(Body),
});

/**
 * @hime5 artifact-host.contract.feedback.decide-review-input
 * @stability experimental
 */
export const DecideReviewInput = Schema.Struct({
  slug: ArtifactSlug,
  revision: Schema.Finite,
  decision: ReviewDecision,
  note: Schema.optionalKey(Body),
});

/**
 * @hime5 artifact-host.contract.feedback.set-state-input
 * @stability experimental
 */
export const SetStateInput = Schema.Struct({
  slug: ArtifactSlug,
  key: ShortName,
  value: Schema.Unknown,
});

/**
 * @hime5 artifact-host.contract.feedback.author-kind
 * @stability experimental
 */
export const AuthorKind = Schema.Enum({ person: "person", agent: "agent" });

/**
 * @hime5 artifact-host.contract.feedback.comment
 * @stability experimental
 */
export const Comment = Schema.Struct({
  id: Schema.String,
  revision: Schema.Finite,
  author: Schema.String,
  authorKind: AuthorKind,
  body: Schema.String,
  injectionFlagged: Schema.Boolean,
  sentToAi: Schema.Boolean,
  createdAt: Schema.String,
});

/**
 * @hime5 artifact-host.contract.feedback.comment-thread
 * @stability experimental
 */
export const CommentThread = Schema.Struct({
  threadId: Schema.String,
  resolved: Schema.Boolean,
  anchor: Schema.optionalKey(FeedbackAnchor),
  comments: Schema.Array(Comment),
});

/**
 * @hime5 artifact-host.contract.feedback.read-feedback-input
 * @stability experimental
 */
export const ReadFeedbackInput = Schema.Struct({
  slug: ArtifactSlug,
  includeResolved: Schema.optionalKey(Schema.Boolean),
});
