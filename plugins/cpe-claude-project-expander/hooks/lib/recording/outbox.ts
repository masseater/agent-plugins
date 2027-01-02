import { env } from "node:process";

import { Array as Arr, Effect, FileSystem, Option, Order, Path, String as Str, pipe } from "effect";

import { inHome, namesIn, readText, writeText } from "#hooks/lib/place.ts";

import { withoutEnvironment } from "./environment.ts";
import { fromLines, jsonLines } from "./event.ts";
import type { Event } from "./event.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.outbox.extension */
const EXTENSION = ".jsonl";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.outbox.punctuation */
const PUNCTUATION = ["-", ":", "."];
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.outbox.start */
const START = 0;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.outbox.waiting */
export interface Waiting {
  readonly file: string;
  readonly thread: string;
  readonly turn: string;
  readonly text: string;
}

const compact = (at: string): string =>
  pipe(Arr.fromIterable(at), Arr.difference(PUNCTUATION), Arr.join(""));

const safeLines = Effect.fn(function* safeLines(events: readonly Event[]) {
  const environment = yield* Effect.sync(() => ({ ...env }));
  const text = jsonLines(events);
  return withoutEnvironment(environment)(text);
});

/** @internal */
export const putTurn = Effect.fn(function* putTurn(thread: string, events: readonly Event[]) {
  const first = Arr.head(events);
  if (Option.isNone(first)) {
    return;
  }
  const text = yield* safeLines(events);
  const file = yield* inHome("outbox", thread, `${compact(first.value.at)}${EXTENSION}`);
  yield* writeText(file, text);
});

const waitingIn = Effect.fn(function* waitingIn(outbox: string, thread: string, name: string) {
  const path = yield* Path.Path;
  const file = path.join(outbox, thread, name);
  const text = yield* readText(file);
  const turn = Str.slice(START, -EXTENSION.length)(name);
  return { file, thread, turn, text: Option.getOrElse(text, () => "") } satisfies Waiting;
});

const turnsOf = Effect.fn(function* turnsOf(outbox: string, thread: string) {
  const path = yield* Path.Path;
  const names = yield* namesIn(path.join(outbox, thread));
  const turns = pipe(names, Arr.filter(Str.endsWith(EXTENSION)));
  return yield* Effect.forEach(turns, (name) => waitingIn(outbox, thread, name), {
    concurrency: 8,
  });
});

const byTurn = Order.mapInput(Order.String, ({ turn }: Waiting) => turn);

/** @internal */
export const waitingTurns = Effect.fn(function* waitingTurns() {
  const outbox = yield* inHome("outbox");
  const threads = yield* namesIn(outbox);
  const turns = yield* Effect.forEach(threads, (thread) => turnsOf(outbox, thread), {
    concurrency: 4,
  });
  return pipe(Arr.flatten(turns), Arr.sortBy(byTurn));
});

/** @internal */
export const keepPending = Effect.fn(function* keepPending(
  session: string,
  key: string,
  event: Event,
) {
  const text = yield* safeLines([event]);
  const file = yield* inHome("pending", session, `${compact(event.at)}-${key}${EXTENSION}`);
  yield* writeText(file, text);
});

/** @internal */
export const gatherPending = Effect.fn(function* gatherPending(session: string) {
  const path = yield* Path.Path;
  const folder = yield* inHome("pending", session);
  const names = yield* namesIn(folder);
  const files = pipe(
    names,
    Arr.map((name) => path.join(folder, name)),
  );
  const texts = yield* Effect.forEach(files, readText, { concurrency: 8 });
  return { files, events: fromLines(Arr.join(Arr.getSomes(texts), "")) };
});

/** @internal */
export const discard = Effect.fn(function* discard(files: readonly string[]) {
  const fs = yield* FileSystem.FileSystem;
  yield* Effect.forEach(files, (file) => fs.remove(file, { force: true }), {
    concurrency: 8,
    discard: true,
  });
});
