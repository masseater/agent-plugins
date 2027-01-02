import { toJson } from "@r_masseater/quinvaro";
import {
  Array as Arr,
  Boolean as Bool,
  Option,
  Predicate,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.event.prompt */
const Prompt = Schema.TaggedStruct("Prompt", { at: Schema.String, text: Schema.String });
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.event.text */
const Text = Schema.TaggedStruct("Text", { at: Schema.String, text: Schema.String });
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.event.tool */
const Tool = Schema.TaggedStruct("Tool", {
  at: Schema.String,
  name: Schema.String,
  input: Schema.Record(Schema.String, Schema.Unknown),
  result: Schema.Unknown,
  failed: Schema.Boolean,
  agent: Schema.optionalKey(Schema.String),
});
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.event.stopped */
const Stopped = Schema.TaggedStruct("Stopped", {
  at: Schema.String,
  error: Schema.String,
  message: Schema.String,
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.event.event-schema */
const EventSchema = Schema.Union([Prompt, Text, Tool, Stopped]);
export type Event = typeof EventSchema.Type;
export type ToolEvent = typeof Tool.Type;

const decodeEvent = Schema.decodeUnknownOption(Schema.fromJsonString(EventSchema));

export const isTool = (event: Event): event is ToolEvent => Predicate.isTagged(event, "Tool");

export const jsonLines = (values: readonly unknown[]): string =>
  pipe(
    values,
    Arr.map((value) => `${toJson(value)}\n`),
    Arr.join(""),
  );

export const fromLines = (text: string): readonly Event[] =>
  pipe(
    Str.split("\n")(text),
    Arr.map((line) => decodeEvent(line)),
    Arr.getSomes,
  );

const isImage = (value: object): boolean =>
  "type" in value && value.type === "image" && "source" in value;

export const withoutImages = (value: unknown): unknown => {
  if (Arr.isArray(value)) {
    return pipe(
      value,
      Arr.map((inner) => withoutImages(inner)),
    );
  }
  if (!Predicate.isReadonlyObject(value)) {
    return value;
  }
  return Bool.match(isImage(value), {
    onTrue: () => ({ type: "image", omitted: toJson(value).length }),
    onFalse: () =>
      pipe(
        value,
        Rec.map((inner) => withoutImages(inner)),
      ),
  });
};

const decodeText = Schema.decodeUnknownOption(Schema.Struct({ text: Schema.String }));

export const resultText = (result: unknown): string => {
  if (Predicate.isString(result)) {
    return result;
  }
  return pipe(
    Arr.ensure(result),
    Arr.map((block) => decodeText(block)),
    Arr.getSomes,
    Arr.map(({ text }) => text),
    Arr.join("\n"),
  );
};

export const jsonLinesIn = (text: string): readonly string[] =>
  pipe(Str.split("\n")(text), Arr.map(Str.trim), Arr.filter(Str.startsWith("{")));

export const jsonLineIn = (event: ToolEvent): readonly string[] =>
  jsonLinesIn(resultText(event.result));

export const inputText = (event: ToolEvent, key: string): Option.Option<string> =>
  Option.liftPredicate(event.input[key], Predicate.isString);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.event.project-input */
const PROJECT_INPUT = "project_id";

export const isAbout =
  (project: string) =>
  (event: ToolEvent): boolean =>
    pipe(
      inputText(event, PROJECT_INPUT),
      Option.getOrElse(() => project),
      (named) => named === project,
    );
