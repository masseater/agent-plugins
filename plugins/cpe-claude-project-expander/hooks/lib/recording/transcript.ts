import {
  Array as Arr,
  Boolean as Bool,
  Option,
  Order,
  Predicate,
  Schema,
  String as Str,
  pipe,
} from "effect";

import { resultText, withoutImages } from "./event.ts";
import type { Event, ToolEvent } from "./event.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.transcript.content-schema */
const ContentSchema = Schema.Union([Schema.String, Schema.Array(Schema.Unknown)]);
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.transcript.speaker */
const SPEAKER = { user: "user", assistant: "assistant" } as const;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.transcript.line-schema */
const LineSchema = Schema.Struct({
  type: Schema.Literals([SPEAKER.user, SPEAKER.assistant]),
  isMeta: Schema.optionalKey(Schema.Boolean),
  isSidechain: Schema.optionalKey(Schema.Boolean),
  isCompactSummary: Schema.optionalKey(Schema.Boolean),
  timestamp: Schema.String,
  cwd: Schema.optionalKey(Schema.String),
  message: Schema.Struct({ content: ContentSchema }),
  toolUseResult: Schema.optionalKey(Schema.Unknown),
});
type Line = typeof LineSchema.Type;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.transcript.use-block */
const UseBlock = Schema.Struct({
  type: Schema.Literal("tool_use"),
  id: Schema.String,
  name: Schema.String,
  input: Schema.Record(Schema.String, Schema.Unknown),
});
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.transcript.result-block */
const ResultBlock = Schema.Struct({
  type: Schema.Literal("tool_result"),
  tool_use_id: Schema.String,
  content: Schema.optionalKey(Schema.Unknown),
  is_error: Schema.optionalKey(Schema.Boolean),
});

const decodeLine = Schema.decodeUnknownOption(Schema.fromJsonString(LineSchema));
const decodeUse = Schema.decodeUnknownOption(UseBlock);
const decodeResult = Schema.decodeUnknownOption(ResultBlock);

const blocksOf = ({ message: { content } }: Line): readonly unknown[] => {
  if (Predicate.isString(content)) {
    return [{ type: "text", text: content }];
  }
  return content;
};

const saidIn = (line: Line): readonly Event[] => {
  const text = resultText(line.message.content);
  const skipped = line.isMeta === true || line.isCompactSummary === true;
  if (skipped || Str.isEmpty(Str.trim(text))) {
    return [];
  }
  const said = { at: line.timestamp, text };
  return Bool.match(line.type === SPEAKER.user, {
    onTrue: (): readonly Event[] => [{ _tag: "Prompt", ...said }],
    onFalse: (): readonly Event[] => [{ _tag: "Text", ...said }],
  });
};

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.transcript.shortened */
const SHORTENED = "<persisted-output>";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.transcript.saved-to */
const SAVED_TO = "Full output saved to: ";

const wholeResult = ({ toolUseResult }: Line, { content }: typeof ResultBlock.Type): unknown => {
  const shortened = pipe(resultText(content), Str.trimStart, Str.startsWith(SHORTENED));
  return Bool.match(shortened && Predicate.isNotUndefined(toolUseResult), {
    onTrue: () => toolUseResult,
    onFalse: () => content,
  });
};

type Uses = ReadonlyMap<string, typeof UseBlock.Type>;

const usesIn = (lines: readonly Line[]): Uses => {
  const uses = pipe(
    lines,
    Arr.flatMap(blocksOf),
    Arr.map((block) => decodeUse(block)),
    Arr.getSomes,
  );
  return new Map(
    pipe(
      uses,
      Arr.map((use) => [use.id, use] as const),
    ),
  );
};

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.transcript.caller */
type Caller = Readonly<{ agent?: string }>;

const calledBy =
  (uses: Uses, line: Line, caller: Caller) =>
  (result: typeof ResultBlock.Type): Option.Option<Event> =>
    Option.map(Option.fromUndefinedOr(uses.get(result.tool_use_id)), ({ name, input }): Event => ({
      _tag: "Tool",
      at: line.timestamp,
      name,
      input,
      result: withoutImages(wholeResult(line, result)),
      failed: result.is_error === true,
      ...caller,
    }));

const calledIn =
  (uses: Uses, caller: Caller = {}) =>
  (line: Line): readonly Event[] =>
    pipe(
      blocksOf(line),
      Arr.map((block) => decodeResult(block)),
      Arr.getSomes,
      Arr.map(calledBy(uses, line, caller)),
      Arr.getSomes,
    );

const isShortened = ({ result }: ToolEvent): boolean =>
  pipe(resultText(result), Str.trimStart, Str.startsWith(SHORTENED));

/** @internal */
export const resultFile = (event: ToolEvent): Option.Option<string> =>
  pipe(
    Str.split("\n")(resultText(event.result)),
    Arr.findFirst((line) => isShortened(event) && Str.includes(SAVED_TO)(line)),
    Option.flatMap((line) => Arr.last(Str.split(SAVED_TO)(line))),
    Option.map(Str.trim),
  );

const byTime = Order.mapInput(Order.String, ({ at }: Event) => at);

const linesIn = (transcript: string): readonly Line[] =>
  pipe(
    Str.split("\n")(transcript),
    Arr.map((line) => decodeLine(line)),
    Arr.getSomes,
  );

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.transcript.heard */
export interface Heard {
  readonly events: readonly Event[];
  readonly prompts: readonly string[];
  readonly directories: readonly string[];
}

export const heardIn = (transcript: string, until: string): Heard => {
  const lines = pipe(
    linesIn(transcript),
    Arr.filter(({ isSidechain }) => isSidechain !== true),
  );
  const uses = usesIn(lines);
  return {
    events: pipe(
      lines,
      Arr.filter(({ timestamp }) => timestamp > until),
      Arr.flatMap((line) => [...saidIn(line), ...calledIn(uses)(line)]),
      Arr.sortBy(byTime),
    ),
    prompts: pipe(
      lines,
      Arr.filter(({ type }) => type === SPEAKER.user),
      Arr.map(({ message }) => resultText(message.content)),
    ),
    directories: pipe(
      lines,
      Arr.map(({ cwd }) => Option.fromUndefinedOr(cwd)),
      Arr.getSomes,
      Arr.dedupe,
    ),
  };
};

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.transcript.span */
export type Span = Readonly<{ after: string; through: string }>;

export const calledByAgent = (
  { agent, transcript }: Readonly<{ agent: string; transcript: string }>,
  { after, through }: Span,
): readonly Event[] => {
  const lines = linesIn(transcript);
  const uses = usesIn(lines);
  return pipe(
    lines,
    Arr.filter(({ timestamp }) => timestamp > after && timestamp <= through),
    Arr.flatMap(calledIn(uses, { agent })),
  );
};
