import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { FeedbackAnchor, FrameNews, Rect } from "#/contract/index.ts";
import type {
  AddComment,
  ArtifactView,
  DecideReview,
  ResolveThread,
  RestoreVersion,
  ShareArtifact,
} from "#/view/index.ts";

import { Viewport } from "./controls/index.ts";

/** @hime5 artifact-host.screen.page-message.panel */
const Panel = Schema.Literals(["none", "title", "comments", "review", "share"]);

/** @hime5 artifact-host.screen.page-message.placed */
const Placed = Schema.Union([
  Schema.TaggedStruct("Nowhere", {}),
  Schema.TaggedStruct("Writing", { anchor: FeedbackAnchor, rect: Rect }),
  Schema.TaggedStruct("Reading", { threadId: Schema.String, rect: Rect }),
]);

/**
 * @hime5 artifact-host.screen.page-message.page-model
 * @stability experimental
 */
export const PageModel = Schema.Struct({
  panel: Panel,
  placed: Placed,
  annotating: Schema.Boolean,
  viewport: Viewport,
  shown: Schema.String,
});

/**
 * @hime5 artifact-host.screen.page-message.page-message
 * @stability experimental
 */
export const PageMessage = UiSchema.TaggedEnum({
  Opened: { panel: Panel },
  LeftPlace: {},
  ToggledAnnotating: {},
  Resized: { viewport: Viewport },
  ChoseThread: { threadId: Schema.String },
  Heard: { news: FrameNews },
  Kept: { values: Schema.Record(Schema.String, Schema.Unknown) },
});

/**
 * @hime5 artifact-host.screen.page-message.sent
 * @stability experimental
 */
export type PageSent = typeof PageMessage.Type;

/** @stability experimental */
export type PageState = typeof PageModel.Type;

/** @stability experimental */
export type PageShown = typeof ArtifactView.Type;

/** @stability experimental */
export type PageDrawn = View.Content<
  PageSent,
  AddComment | DecideReview | ResolveThread | RestoreVersion | ShareArtifact
>;

/** @stability experimental */
export type PageHtml = Html.H<PageSent>;

/**
 * @hime5 artifact-host.screen.page-message.page-draw
 * @stability experimental
 */
export type PageDraw = (html: PageHtml, view: PageShown, state: PageState) => PageDrawn;
