import { Schema } from "effect";

import { CommentThread, ReviewDecision, TokenScope, Visibility } from "#/contract/index.ts";

/** @hime5 artifact-host.view.artifact-view.answer */
const Answer = Schema.Struct({
  questionKey: Schema.String,
  chosenValue: Schema.String,
  decidedBy: Schema.String,
  decidedAt: Schema.String,
});

/** @hime5 artifact-host.view.artifact-view.version */
const Version = Schema.Struct({
  number: Schema.Finite,
  author: Schema.String,
  summary: Schema.String,
  createdAt: Schema.String,
  restorable: Schema.Boolean,
});

/** @hime5 artifact-host.view.artifact-view.review */
const Review = Schema.Struct({
  decision: ReviewDecision,
  note: Schema.String,
  decidedBy: Schema.String,
  decidedAt: Schema.String,
});

/** @hime5 artifact-host.view.artifact-view.sharing */
const Sharing = Schema.Struct({
  visibility: Visibility,
  allowedEmails: Schema.Array(Schema.String),
  pinnedRevision: Schema.NullOr(Schema.Finite),
});

/** @hime5 artifact-host.view.artifact-view.artifact-view */
export const ArtifactView = Schema.Struct({
  slug: Schema.String,
  title: Schema.String,
  url: Schema.String,
  createdBy: Schema.String,
  role: Schema.Literals(["owner", "member", "viewer"]),
  viewer: Schema.NullOr(Schema.String),
  revision: Schema.Finite,
  latestRevision: Schema.Finite,
  frameUrl: Schema.String,
  timeZone: Schema.String,
  canSetState: Schema.Boolean,
  state: Schema.Record(Schema.String, Schema.Unknown),
  answers: Schema.Array(Answer),
  threads: Schema.Array(CommentThread),
  review: Schema.NullOr(Review),
  versions: Schema.Array(Version),
  sharing: Sharing,
});

/** @hime5 artifact-host.view.artifact-view.shelf-item */
export const ShelfItem = Schema.Struct({
  slug: Schema.String,
  title: Schema.String,
  project: Schema.NullOr(Schema.String),
  revision: Schema.Finite,
  review: Schema.NullOr(ReviewDecision),
  openThreads: Schema.Finite,
  visibility: Visibility,
  updatedAt: Schema.String,
});

/** @hime5 artifact-host.view.artifact-view.issued-key */
export const ListedKey = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  scope: TokenScope,
  createdAt: Schema.String,
});

/** @hime5 artifact-host.view.artifact-view.artifact-view-type */
export type ArtifactShown = typeof ArtifactView.Type;
