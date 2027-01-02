import { Schema } from "effect";

/** @hime5 artifact-host.contract.feedback.ask-option */
const AskOption = Schema.Struct({
  value: Schema.NonEmptyString,
  label: Schema.NonEmptyString,
  description: Schema.optionalKey(Schema.String),
});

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
