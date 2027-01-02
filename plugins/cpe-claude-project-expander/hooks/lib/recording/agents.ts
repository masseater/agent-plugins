import { Array as Arr, Effect, Option, Path, String as Str, pipe } from "effect";

import { namesIn, readText } from "#hooks/lib/place.ts";

import { isTool } from "./event.ts";
import type { Event } from "./event.ts";
import { calledByAgent, resultFile } from "./transcript.ts";
import type { Span } from "./transcript.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.agents.extension */
const EXTENSION = ".jsonl";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.agents.folder */
const FOLDER = "subagents";

const eventsIn = Effect.fn(function* eventsIn(file: string, span: Span) {
  const path = yield* Path.Path;
  const text = yield* readText(file);
  const agent = path.basename(file, EXTENSION);
  const transcript = Option.getOrElse(text, () => "");
  return calledByAgent({ agent, transcript }, span);
});

/** @internal */
export const agentEvents = Effect.fn(function* agentEvents(transcript: string, span: Span) {
  const path = yield* Path.Path;
  const session = path.join(path.dirname(transcript), path.basename(transcript, EXTENSION));
  const names = yield* namesIn(path.join(session, FOLDER));
  const files = pipe(
    names,
    Arr.filter(Str.endsWith(EXTENSION)),
    Arr.map((name) => path.join(session, FOLDER, name)),
  );
  const events = yield* Effect.forEach(files, (file) => eventsIn(file, span), { concurrency: 4 });
  return Arr.flatten(events);
});

/** @internal */
export const withWholeResult = Effect.fn(function* withWholeResult(event: Event) {
  if (!isTool(event)) {
    return event;
  }
  const whole = yield* Option.match(resultFile(event), {
    onNone: () => Effect.succeedNone,
    onSome: (file) => readText(file),
  });
  return { ...event, result: Option.getOrElse(whole, () => event.result) } satisfies Event;
});
