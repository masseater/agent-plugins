import { Array as Arr, Option, Record, Schema, pipe } from "effect";
import type { Predicate } from "effect";

import { HookInputs, matchesOf } from "#/claude/index.ts";
import type {
  HookOutputSchema,
  HookEvent,
  HookInput,
  HookOutput,
  InputOf,
  Triggers,
} from "#/claude/index.ts";

type InputSchema = (typeof HookInputs)[HookEvent];

const schemaOf =
  (on: Triggers) =>
  (event: HookEvent): Option.Option<InputSchema> =>
    pipe(
      Option.fromUndefinedOr<unknown>(on[event]),
      Option.map((): InputSchema => HookInputs[event]),
    );

/** @hime5 agent-effect-plugins.hook-triggers.events */
const EVENTS = Record.keys(HookInputs);

export const inputSchemaOf = (on: Triggers): Schema.Union<readonly InputSchema[]> => {
  const pick = schemaOf(on);
  return Schema.Union(pipe(EVENTS, Arr.map(pick), Arr.getSomes));
};

export const answerOf = (output: HookOutput<HookEvent>): (typeof HookOutputSchema)["Type"] =>
  output;

/** @hime5 agent-effect-plugins.hook-triggers.event-call */
const EventCall = Schema.Struct({
  hook_event_name: Schema.Literals(EVENTS),
  tool_name: Schema.optionalKey(Schema.String),
  source: Schema.optionalKey(Schema.String),
});

export const eventCallOf = Schema.decodeUnknownOption(EventCall);

/** @hime5 agent-effect-plugins.hook-triggers.tool-filter */
type ToolFilter = Readonly<{ tools?: readonly string[]; matcher?: string }>;

const listed = (tools: readonly string[], tool: string | undefined): boolean =>
  pipe(
    Option.fromUndefinedOr(tool),
    Option.exists((name) => Arr.contains(tools, name)),
  );

export const isFor =
  <On extends Triggers>(on: On) =>
  (input: unknown): input is InputOf<On> =>
    pipe(
      eventCallOf(input),
      Option.exists(({ hook_event_name: event, tool_name: tool }) =>
        pipe(
          Option.fromUndefinedOr(on[event]),
          Option.flatMapNullishOr((trigger) => trigger.tools),
          Option.match({ onNone: () => true, onSome: (tools) => listed(tools, tool) }),
        ),
      ),
    );

export const matcherAllows = (on: Triggers, input: HookInput<HookEvent>): boolean =>
  pipe(
    eventCallOf(input),
    Option.flatMap(({ hook_event_name: event, tool_name: tool, source }) =>
      Option.all([
        pipe(
          Option.fromUndefinedOr(on[event]),
          Option.flatMapNullishOr((trigger) => trigger.matcher),
        ),
        Option.fromUndefinedOr(tool ?? source),
      ]),
    ),
    Option.match({ onNone: () => true, onSome: ([matcher, value]) => matchesOf(matcher)(value) }),
  );

export const acceptsTool =
  (on: Triggers, event: HookEvent): Predicate.Predicate<string> =>
  (tool) => {
    const { tools = [tool], matcher = "" }: ToolFilter = on[event] ?? {};
    return Arr.contains(tools, tool) && matchesOf(matcher)(tool);
  };

export const takes = (triggers: Triggers, event: HookEvent): boolean =>
  Option.isSome(Option.fromUndefinedOr<unknown>(triggers[event]));
