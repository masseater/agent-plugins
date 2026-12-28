import { Schema } from "effect";

import { ArtifactSlug } from "./artifact.ts";
import { FeedbackAnchor, ReviewDecision } from "./feedback.ts";

/** @hime5 artifact-host.contract.inbox.address-limit */
const ADDRESS_LIMIT = 300;

/**
 * @hime5 artifact-host.contract.inbox.address
 * @stability experimental
 */
export const Address = Schema.NonEmptyString.check(Schema.isMaxLength(ADDRESS_LIMIT));

/** @hime5 artifact-host.contract.inbox.screened */
const screened = { injectionFlagged: Schema.Boolean, screened: Schema.Boolean };

/**
 * @hime5 artifact-host.contract.inbox.inbox-event-payload
 * @stability experimental
 */
export const InboxEventPayload = Schema.Union([
  Schema.Struct({
    kind: Schema.Literal("file_pushed"),
    revision: Schema.Finite,
    beforeHash: Schema.String,
    afterHash: Schema.NonEmptyString,
    changedPaths: Schema.Array(Schema.String),
    sanitizedSummary: Schema.String,
    ...screened,
  }),
  Schema.Struct({
    kind: Schema.Literal("comment_added"),
    commentId: Schema.NonEmptyString,
    threadId: Schema.NonEmptyString,
    sentToAi: Schema.Boolean,
    anchor: Schema.optionalKey(FeedbackAnchor),
    sanitizedPreview: Schema.String,
    ...screened,
  }),
  Schema.Struct({
    kind: Schema.Literal("ask_answered"),
    decisionId: Schema.NonEmptyString,
    questionKey: Schema.NonEmptyString,
    sanitizedAnswer: Schema.String,
    ...screened,
  }),
  Schema.Struct({
    kind: Schema.Literal("review_decided"),
    decisionId: Schema.NonEmptyString,
    decision: ReviewDecision,
    revision: Schema.Finite,
    revisionHash: Schema.NonEmptyString,
    unresolvedCommentCount: Schema.Finite,
    sanitizedNotePreview: Schema.String,
    ...screened,
  }),
]);

/**
 * @hime5 artifact-host.contract.inbox.inbox-event
 * @stability experimental
 */
export const InboxEvent = Schema.Struct({
  seq: Schema.Finite,
  artifactSlug: ArtifactSlug,
  actorId: Schema.NonEmptyString,
  createdAt: Schema.NonEmptyString,
  blocking: Schema.Boolean,
  payload: InboxEventPayload,
});

/**
 * @hime5 artifact-host.contract.inbox.poll-inbox-input
 * @stability experimental
 */
export const PollInboxInput = Schema.Struct({
  consumerId: Address,
  limit: Schema.optionalKey(Schema.Finite),
});

/**
 * @hime5 artifact-host.contract.inbox.poll-inbox-output
 * @stability experimental
 */
export const PollInboxOutput = Schema.Struct({
  latestSeq: Schema.Finite,
  hasMore: Schema.Boolean,
  events: Schema.Array(InboxEvent),
});

/**
 * @hime5 artifact-host.contract.inbox.ack-inbox-input
 * @stability experimental
 */
export const AckInboxInput = Schema.Struct({ consumerId: Address, throughSeq: Schema.Finite });

/**
 * @hime5 artifact-host.contract.inbox.ack-inbox-output
 * @stability experimental
 */
export const AckInboxOutput = Schema.Struct({ claimedSeqs: Schema.Array(Schema.Finite) });

/**
 * @hime5 artifact-host.contract.inbox.unread-input
 * @stability experimental
 */
export const UnreadInput = Schema.Struct({ notify: Address });

/**
 * @hime5 artifact-host.contract.inbox.unread-output
 * @stability experimental
 */
export const UnreadOutput = Schema.Struct({
  consumers: Schema.Array(Schema.Struct({ consumerId: Address, unreadCount: Schema.Finite })),
});

/**
 * @hime5 artifact-host.contract.inbox.hand-over-input
 * @stability experimental
 */
export const HandOverInput = Schema.Struct({
  fromConsumerId: Address,
  toConsumerId: Address,
  notify: Address,
});

/**
 * @hime5 artifact-host.contract.inbox.hand-over-output
 * @stability experimental
 */
export const HandOverOutput = Schema.Struct({ movedSubscriptions: Schema.Finite });

/**
 * @hime5 artifact-host.contract.inbox.wake-notice
 * @stability experimental
 */
export const WakeNotice = Schema.Struct({
  id: Schema.NonEmptyString,
  notify: Schema.NonEmptyArray(Address),
  event: InboxEvent,
});
