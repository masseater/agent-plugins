import { Option, Schema } from "effect";

/** @hime5 plamo-ja.hooks.lib.schema.message-state-schema */
export const MessageStateSchema = Schema.Struct({
  fence: Schema.OptionFromNullOr(Schema.String),
  done: Schema.Record(Schema.String, Schema.String),
});

export type MessageState = typeof MessageStateSchema.Type;

export const emptyMessageState: MessageState = { fence: Option.none(), done: {} };
