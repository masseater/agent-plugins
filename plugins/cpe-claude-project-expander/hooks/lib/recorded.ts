import { Array as Arr, Effect, Option, pipe } from "effect";

import type { Event } from "./event.ts";
import { putTurn } from "./outbox.ts";
import { nowIso, readSession, readText, writeSession } from "./place.ts";
import type { Session } from "./place.ts";
import { heardIn } from "./transcript.ts";
import type { Heard } from "./transcript.ts";
import { addressOf } from "./wake.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.recorded.stopping */
export type Stopping = Readonly<{ session_id: string; transcript_path: string }> &
  (
    | Readonly<{ hook_event_name: "Stop" }>
    | Readonly<{
        hook_event_name: "StopFailure";
        error: string;
        last_assistant_message?: string | undefined;
      }>
  );

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.recorded.place */
interface Place {
  readonly project: string;
  readonly thread: string;
  readonly name: Option.Option<string>;
}

const placeOf = ({ prompts }: Heard): Option.Option<Place> =>
  pipe(
    prompts,
    Arr.findFirst((prompt) =>
      pipe(
        addressOf(prompt),
        Option.flatMap(({ thread, project, name }) =>
          pipe(
            thread,
            Option.map((id) => ({ thread: id, project, name })),
          ),
        ),
      ),
    ),
  );

const eventsOf = Effect.fn(function* eventsOf(input: Stopping, { events }: Heard) {
  if (input.hook_event_name === "Stop") {
    return events;
  }
  const at = yield* nowIso;
  const { error, last_assistant_message: message = "" } = input;
  const stopped: Event = { _tag: "Stopped", at, error, message };
  return [...events, stopped];
});

const heardSince = Effect.fn(function* heardSince(file: string, before: Option.Option<Session>) {
  const transcript = yield* readText(file);
  return heardIn(
    Option.getOrElse(transcript, () => ""),
    Option.match(before, { onNone: () => "", onSome: ({ until }) => until }),
  );
});

/** @internal */
export const recorded = Effect.fn(function* recorded(input: Stopping) {
  const before = yield* readSession(input.session_id);
  const heard = yield* heardSince(input.transcript_path, before);
  const place = placeOf(heard);
  if (Option.isNone(place)) {
    return Option.none();
  }
  const { project: self, thread, name } = place.value;
  const events = yield* eventsOf(input, heard);
  yield* putTurn(thread, events);
  yield* writeSession(input.session_id, {
    self,
    thread,
    told: Option.exists(before, ({ told }) => told),
    until: pipe(
      Arr.last(events),
      Option.map(({ at }) => at),
      Option.orElse(() =>
        pipe(
          before,
          Option.map(({ until }) => until),
        ),
      ),
      Option.getOrElse(() => ""),
    ),
  });
  return Option.some({ thread, name, events, directories: heard.directories });
});
