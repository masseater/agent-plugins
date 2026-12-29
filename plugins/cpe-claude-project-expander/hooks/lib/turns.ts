import { Array as Arr, Effect, Option, pipe } from "effect";

import type { Draft } from "./draft.ts";
import { fromLines, isTool, jsonLines, resultText } from "./event.ts";
import type { Event, ToolEvent } from "./event.ts";
import { applyHistory, markOldHistories } from "./histories.ts";
import { logOf } from "./log.ts";
import { waitingTurns } from "./outbox.ts";
import type { Waiting } from "./outbox.ts";
import { applyMemory } from "./pages.ts";
import { applyThread, applyThreadList } from "./threads.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.turns.settings */
const SETTINGS = "mcp__hearthbot__get_project_settings";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.turns.settings-file */
const SETTINGS_FILE = "settings.md";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.turns.withheld */
const WITHHELD = "（redact.json の指定で残していない）";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.turns.rules */
export interface Rules {
  readonly since: string;
  readonly withheld: readonly string[];
}

const withheldFrom =
  (withheld: readonly string[]) =>
  (event: Event): Event => {
    if (isTool(event) && Arr.contains(withheld, event.name)) {
      return { ...event, result: WITHHELD };
    }
    return event;
  };

const applyTool = Effect.fn(function* applyTool(draft: Draft, thread: string, event: ToolEvent) {
  yield* applyHistory(draft, thread, event);
  yield* applyThreadList(draft, event);
  if (event.name === SETTINGS) {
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
  { thread, since }: Readonly<{ thread: string; since: string }>,
) {
  const tools = pipe(
    events,
    Arr.filter(isTool),
    Arr.filter(({ failed }) => !failed),
  );
  yield* Effect.forEach(tools, (event) => applyTool(draft, thread, event), {
    concurrency: 1,
    discard: true,
  });
  yield* Effect.forEach(
    pipe(
      tools,
      Arr.filter(({ at }) => at >= since),
    ),
    (event) => applyMemory(draft, event),
    { concurrency: 1, discard: true },
  );
});

const applyTurn = Effect.fn(function* applyTurn(
  draft: Draft,
  { thread, turn, text }: Waiting,
  { since, withheld }: Rules,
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
  yield* applyThread(draft, thread, events);
  yield* applyTools(draft, events, { thread, since });
});

/** @internal */
export const applyWaiting = Effect.fn(function* applyWaiting(draft: Draft, rules: Rules) {
  const turns = yield* waitingTurns();
  yield* Effect.forEach(turns, (turn) => applyTurn(draft, turn, rules), {
    concurrency: 1,
    discard: true,
  });
  yield* markOldHistories(draft);
  return pipe(
    turns,
    Arr.map(({ file }) => file),
  );
});
