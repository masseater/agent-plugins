import { Schema } from "effect";

import { FeedbackAnchor } from "./feedback.ts";

/**
 * @hime5 artifact-host.contract.frame.rect
 * @stability experimental
 */
export const Rect = Schema.Struct({
  x: Schema.Finite,
  y: Schema.Finite,
  width: Schema.Finite,
  height: Schema.Finite,
});

/** @hime5 artifact-host.contract.frame.frame-answer */
const FrameAnswer = Schema.Struct({
  questionKey: Schema.String,
  chosenValue: Schema.String,
  caption: Schema.String,
});

/** @hime5 artifact-host.contract.frame.frame-mark */
const FrameMark = Schema.Struct({
  threadId: Schema.String,
  anchor: FeedbackAnchor,
  label: Schema.String,
  resolved: Schema.Boolean,
});

/**
 * @hime5 artifact-host.contract.frame.frame-orders
 * @stability experimental
 */
export const FrameOrders = Schema.Struct({
  words: Schema.Struct({ freeText: Schema.String, send: Schema.String }),
  state: Schema.Record(Schema.String, Schema.Unknown),
  answers: Schema.Array(FrameAnswer),
  canAnswer: Schema.Boolean,
  annotating: Schema.Boolean,
  marks: Schema.Array(FrameMark),
  shown: Schema.String,
  outlining: Schema.Boolean,
  compared: Schema.Array(Schema.String),
});

/**
 * @hime5 artifact-host.contract.frame.frame-news
 * @stability experimental
 */
export const FrameNews = Schema.Union([
  Schema.TaggedStruct("Ready", {}),
  Schema.TaggedStruct("Left", {}),
  Schema.TaggedStruct("StateChanged", { key: Schema.String, value: Schema.Unknown }),
  Schema.TaggedStruct("Answered", {
    questionKey: Schema.String,
    prompt: Schema.String,
    chosenValue: Schema.String,
  }),
  Schema.TaggedStruct("Picked", { anchor: FeedbackAnchor, rect: Rect }),
  Schema.TaggedStruct("Opened", { threadId: Schema.String, rect: Rect }),
  Schema.TaggedStruct("Outlined", { texts: Schema.Array(Schema.String) }),
]);
