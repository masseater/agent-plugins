import {
  Array as Arr,
  Boolean as Bool,
  Match,
  Option,
  Predicate,
  Record as Rec,
  String as Str,
  pipe,
} from "effect";

import { inputText, isTool, resultText } from "./event.ts";
import type { Event, ToolEvent } from "./event.ts";
import { relayedIn, saidIn } from "./wake.ts";
import type { Said } from "./wake.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.log.chat-tools */
const CHAT_TOOLS = "mcp__hearthbot__";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.log.notifications */
const NOTIFICATIONS = "ReadNotifications";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.log.spoken */
const SPOKEN = [
  "post_message",
  "edit_message",
  "request_decision",
  "message_coordinator",
  "message_thread",
  "start_thread",
  "rename_thread",
];
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.log.spoken-keys */
const SPOKEN_KEYS = ["title", "question", "text", "message", "instructions", "context"];
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.log.start */
const START = 0;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.log.minute */
const MINUTE = "2026-12-28T00:00".length;

const quoted = (text: string): string =>
  pipe(
    Str.split("\n")(text),
    Arr.map((line) => Str.trimEnd(`> ${line}`)),
    Arr.join("\n"),
  );

export const minute = (at: string): string =>
  pipe(at, Str.slice(START, MINUTE), Str.replace("T", " "));

const chatTool = ({ name }: ToolEvent): Option.Option<string> =>
  pipe(
    Option.liftPredicate(name, Str.startsWith(CHAT_TOOLS)),
    Option.map(Str.slice(CHAT_TOOLS.length)),
    Option.filter((tool) => Arr.contains(SPOKEN, tool)),
  );

const optionsOf = ({ input }: ToolEvent): readonly string[] =>
  pipe(
    Arr.ensure(input["options"]),
    Arr.filter(Predicate.hasProperty("label")),
    Arr.map(({ label }) => `- ${String(label)}`),
  );

const spokenBy = (event: ToolEvent): Option.Option<string> =>
  Option.map(chatTool(event), (tool) => {
    const texts = pipe(
      SPOKEN_KEYS,
      Arr.map((key) => inputText(event, key)),
      Arr.getSomes,
    );
    const lines = Arr.join([...texts, ...optionsOf(event)], "\n");
    return `**Claude**（${tool}） ${minute(event.at)}\n\n${quoted(lines)}`;
  });

const saidAt =
  (at: string) =>
  ({ who, text }: Said): string =>
    `**${who}** ${minute(at)}\n\n${quoted(text)}`;

const notedIn = (event: ToolEvent): readonly string[] =>
  pipe(
    Option.liftPredicate(event, ({ name }) => name === NOTIFICATIONS),
    Option.map(({ at, result }) => Arr.map(relayedIn(resultText(result)), saidAt(at))),
    Option.getOrElse((): readonly string[] => []),
  );

const entryOf: (event: Event) => readonly string[] = Match.typeTags<Event>()({
  Prompt: ({ at, text }) => Arr.map(saidIn(text), saidAt(at)),
  Tool: (event) => [...Option.toArray(spokenBy(event)), ...notedIn(event)],
  Stopped: ({ at, error, message }) => [
    `**停止** ${minute(at)}\n\n${quoted(`${error} ${message}`)}`,
  ],
  Text: () => [],
});

const toolCounts = (events: readonly Event[]): string =>
  pipe(
    events,
    Arr.filter(isTool),
    Arr.filter(({ name }) => !Str.startsWith(CHAT_TOOLS)(name)),
    Arr.groupBy(({ name }) => name),
    Rec.toEntries,
    Arr.map(([name, { length }]) => `${name} ${String(length)} 回`),
    Arr.join("、"),
  );

export const logOf = (turn: string, events: readonly Event[]): string => {
  const entries = pipe(events, Arr.flatMap(entryOf));
  const tools = toolCounts(events);
  const whole = `[この回の全部](turns/${turn}.jsonl)`;
  const footer = Bool.match(Str.isEmpty(tools), {
    onTrue: () => whole,
    onFalse: () => `使ったツール: ${tools}（${whole}）`,
  });
  return `${Arr.join([...entries, footer, "---"], "\n\n")}\n\n`;
};
