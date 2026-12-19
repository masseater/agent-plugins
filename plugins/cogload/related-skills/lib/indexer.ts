import { Duration, Effect, Option, Path, Schema } from "effect";
import { KeyValueStore } from "effect/persistence";
import { ChildProcess } from "effect/process";
import { SqlClient } from "effect/sql";

import { inState } from "./state.ts";

/** @hime5 cogload.related-skills.lib.indexer.fresh-minutes */
const FRESH_MINUTES = 15;
/** @hime5 cogload.related-skills.lib.indexer.fresh */
const FRESH = Duration.minutes(FRESH_MINUTES);

/** @hime5 cogload.related-skills.lib.indexer.key */
const KEY = "indexing";

/** @hime5 cogload.related-skills.lib.indexer.started-store */
const startedStore = Effect.gen(function* startedStoreOf() {
  const kvs = yield* KeyValueStore.KeyValueStore;
  return KeyValueStore.toSchemaStore(kvs, Schema.Finite);
});

const freshAt =
  (now: number) =>
  (started: number): boolean =>
    now - started < Duration.toMillis(FRESH);

const runningAt = Effect.fn("runningAt")(function* runningAt(now: number) {
  const store = yield* startedStore;
  const started = yield* store.get(KEY);
  return Option.exists(started, freshAt(now));
});

/** @internal */
export const isIndexing = Effect.fn("isIndexing")(function* isIndexing(
  directory: string,
  now: number,
) {
  return yield* inState(directory, runningAt(now)).pipe(Effect.orElseSucceed(() => false));
});

const claimed = Effect.fn("claimed")(function* claimed(now: number) {
  const sql = yield* SqlClient.SqlClient;
  const claim = Effect.gen(function* claiming() {
    const running = yield* runningAt(now);
    if (running) {
      return false;
    }
    const store = yield* startedStore;
    yield* store.set(KEY, now);
    return true;
  });
  return yield* sql.withTransaction(claim);
});

const released = Effect.fn("released")(function* released(started: number) {
  const sql = yield* SqlClient.SqlClient;
  const release = Effect.gen(function* releasing() {
    const store = yield* startedStore;
    const held = yield* store.get(KEY);
    if (Option.contains(held, started)) {
      yield* store.remove(KEY);
    }
  });
  yield* sql.withTransaction(release);
});

/** @internal */
export const takeLock = Effect.fn("takeLock")(function* takeLock(directory: string, now: number) {
  return yield* inState(directory, claimed(now)).pipe(Effect.orElseSucceed(() => false));
});

/** @internal */
export const releaseLock = Effect.fn("releaseLock")(function* releaseLock(
  directory: string,
  started: number,
) {
  yield* inState(directory, released(started));
});

/** @internal */
export const startIndexing = Effect.fn("startIndexing")(function* startIndexing(
  directory: string,
  cwd: string,
  now: number,
) {
  const path = yield* Path.Path;
  if (yield* isIndexing(directory, now)) {
    return;
  }
  const script = path.join(import.meta.dirname, "..", "index-skills.ts");
  const child = yield* ChildProcess.make(process.execPath, [script, cwd], {
    detached: true,
    stdin: "ignore",
    stdout: "ignore",
    stderr: "ignore",
    extendEnv: true,
    env: { CLAUDE_PLUGIN_DATA: directory },
  });
  yield* Effect.asVoid(child.unref);
}, Effect.scoped);
