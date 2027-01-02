import { Array as Arr, Effect, Option, pipe } from "effect";

import {
  fromLines,
  isAbout,
  isTool,
  jsonLines,
  resultText,
  waitingTurns,
} from "#hooks/lib/recording/index.ts";
import type { Event, ToolEvent, Waiting } from "#hooks/lib/recording/index.ts";
import type { Draft } from "#hooks/lib/storage/index.ts";

import { applyHistory, markOldHistories } from "./histories.ts";
import { logOf } from "./log.ts";
import { READ_SETTINGS, applyPages } from "./mirrors.ts";
import { applyThread, applyThreadList } from "./threads.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.turns.settings-file */
const SETTINGS_FILE = "settings.md";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.turns.withheld */
const WITHHELD = "（redact.json の指定で残していない）";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.turns.rules */
export interface Rules {
  readonly project: string;
  readonly withheld: readonly string[];
}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.turns.owner */
type Owner = Readonly<{ thread: string; project: string }>;

const withheldFrom =
  (withheld: readonly string[]) =>
  (event: Event): Event => {
    if (isTool(event) && Arr.contains(withheld, event.name)) {
      return { ...event, result: WITHHELD };
    }
    return event;
  };

const applyTool = Effect.fn(function* applyTool(
  draft: Draft,
  { thread, project }: Owner,
  event: ToolEvent,
) {
  yield* applyHistory(draft, thread, event);
  yield* applyThreadList(draft, project, event);
  yield* applyPages(draft, project, event);
  if (event.name === READ_SETTINGS) {
    yield* draft.set(SETTINGS_FILE, `${resultText(event.result)}\n`);
  }
});

const addLog = Effect.fn(function* addLog(draft: Draft, file: string, text: string) {
  const before = yield* draft.read(file);
  yield* draft.set(file, `${Option.getOrElse(before, () => "")}${text}`);
});

const applyTools = Effect.fn(function* applyTools(
  draft: Draft,
  events: readonly Event[],
  owner: Owner,
) {
  const tools = pipe(
    events,
    Arr.filter(isTool),
    Arr.filter(({ failed }) => !failed),
    Arr.filter(isAbout(owner.project)),
  );
  yield* Effect.forEach(tools, (event) => applyTool(draft, owner, event), {
    concurrency: 1,
    discard: true,
  });
});

const applyTurn = Effect.fn(function* applyTurn(
  draft: Draft,
  { thread, turn, text }: Waiting,
  { project, withheld }: Rules,
) {
  const file = `threads/${thread}/turns/${turn}.jsonl`;
  const done = yield* draft.read(file);
  const events = fromLines(text);
  if (Option.isSome(done) || Arr.isReadonlyArrayEmpty(events)) {
    return;
  }
  const shown = pipe(events, Arr.map(withheldFrom(withheld)));
  yield* draft.set(file, jsonLines(shown));
  yield* addLog(draft, `threads/${thread}/log.md`, logOf(turn, events));
  yield* applyThread(draft, { thread, project }, events);
  yield* applyTools(draft, events, { thread, project });
});

/** @internal */
export const applyWaiting = Effect.fn(function* applyWaiting(draft: Draft, rules: Rules) {
  const turns = yield* waitingTurns();
  yield* Effect.forEach(turns, (turn) => applyTurn(draft, turn, rules), {
    concurrency: 1,
    discard: true,
  });
  yield* markOldHistories(draft);
  return turns;
});
