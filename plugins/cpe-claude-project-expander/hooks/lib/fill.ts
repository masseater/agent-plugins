import { Effect, Option, Schema } from "effect";

import type { Draft } from "./draft.ts";
import type { Event } from "./event.ts";
import { copyFiles } from "./files.ts";
import { writeReadme } from "./front-page.ts";
import { waitingPages } from "./pages.ts";
import { putPatches } from "./patches.ts";
import { nowIso } from "./place.ts";
import type { Home } from "./place.ts";
import { readState, writeState } from "./state.ts";
import type { State } from "./state.ts";
import { applyWaiting } from "./turns.ts";

const taggedError = Schema.TaggedError;

export class Moved extends taggedError<Moved, { readonly brand: unique symbol }>()("Moved", {
  to: Schema.String,
}) {}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.fill.job */
export interface Job {
  readonly home: Home;
  readonly thread: string;
  readonly name: Option.Option<string>;
  readonly events: readonly Event[];
  readonly directories: readonly string[];
  readonly withheld: readonly string[];
  readonly ignored: readonly string[];
}

const stateAfter = Effect.fn(function* stateAfter(known: Option.Option<State>, job: Job) {
  const { self, project } = job.home;
  const before = Option.getOrElse(known, (): State => ({
    active: self,
    projects: [self],
    name: project,
  }));
  if (before.active !== self) {
    return yield* Moved.make({ to: before.active });
  }
  return { ...before, name: Option.getOrElse(job.name, () => before.name) };
});

/** @internal */
export const fill = Effect.fn(function* fill(draft: Draft, job: Job) {
  const known = yield* readState(draft);
  const state = yield* stateAfter(known, job);
  const copied = yield* nowIso;
  yield* writeState(draft, { ...state, copied });
  const turned = yield* applyWaiting(draft, {
    since: Option.getOrElse(Option.fromUndefinedOr(job.home.since), () => ""),
    withheld: job.withheld,
  });
  const skipped = yield* copyFiles(draft, {
    ...job,
    copied: Option.fromUndefinedOr(state.copied),
  });
  const waiting = yield* waitingPages(draft);
  yield* putPatches(draft, { ...job, except: job.home.repository });
  yield* writeReadme(draft, state, skipped);
  return {
    state,
    waiting,
    turned,
    listed: Option.exists(known, ({ name }) => name === state.name),
  };
});
