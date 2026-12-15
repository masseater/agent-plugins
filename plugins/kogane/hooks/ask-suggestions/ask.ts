import { ENDPOINT_FILE } from "@r_masseater/node-repo/local-server";
import { withSqliteStore } from "@r_masseater/node-repo/sqlite-store";
import {
  Array as Arr,
  Clock,
  Context,
  Duration,
  Effect,
  FileSystem,
  Layer,
  Option,
  Path,
  Schema,
  pipe,
} from "effect";
import { KeyValueStore } from "effect/persistence";
import { SqlClient } from "effect/sql";

import type { Suggestion } from "#hooks/api/index.ts";
import { IDLE_LIMIT } from "#hooks/config/index.ts";
import { runDetached } from "#hooks/detach.ts";

import { KoganeClient, koganeClientLayer } from "./client.ts";
import { suggestionsText } from "./suggestions-text.ts";

/**
 * @hime5 kogane.hooks-ask-suggestions-ask.request
 * @internal
 */
export type Request = Readonly<{ directory: string; prompt: string }>;

/** @hime5 kogane.hooks-ask-suggestions-ask.state-file */
const STATE_FILE = "ask.db";
/** @hime5 kogane.hooks-ask-suggestions-ask.starting-key */
const STARTING_KEY = "starting";
/** @hime5 kogane.hooks-ask-suggestions-ask.start-grace-minutes */
const START_GRACE_MINUTES = 1;
/** @hime5 kogane.hooks-ask-suggestions-ask.answer-seconds */
const ANSWER_SECONDS = 3;
/** @hime5 kogane.hooks-ask-suggestions-ask.start-grace */
const START_GRACE = Duration.minutes(START_GRACE_MINUTES);
/** @hime5 kogane.hooks-ask-suggestions-ask.answer-limit */
const ANSWER_LIMIT = Duration.seconds(ANSWER_SECONDS);
const NO_SUGGESTIONS: readonly Suggestion[] = [];

const youngerThan = Effect.fn("youngerThan")(function* youngerThan(
  file: string,
  limit: Duration.Duration,
) {
  const fs = yield* FileSystem.FileSystem;
  const now = yield* Clock.currentTimeMillis;
  const info = yield* Effect.option(fs.stat(file));
  return pipe(
    info,
    Option.flatMap(({ mtime }) => mtime),
    Option.exists((time) => now - time.getTime() < Duration.toMillis(limit)),
  );
});

const claimStart = Effect.fn("claimStart")(function* claimStart(now: number) {
  const sql = yield* SqlClient.SqlClient;
  const kvs = yield* KeyValueStore.KeyValueStore;
  const store = KeyValueStore.toSchemaStore(kvs, Schema.Finite);
  const claim = Effect.gen(function* claiming() {
    const started = yield* store.get(STARTING_KEY);
    const starting = Option.exists(started, (at) => now - at < Duration.toMillis(START_GRACE));
    if (starting) {
      return false;
    }
    yield* store.set(STARTING_KEY, now);
    return true;
  });
  return yield* sql.withTransaction(claim);
});

const startServer = Effect.fn("startServer")(function* startServer(dataDirectory: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const now = yield* Clock.currentTimeMillis;
  yield* fs.makeDirectory(dataDirectory, { recursive: true });
  const file = path.join(dataDirectory, STATE_FILE);
  const claimed = yield* claimStart(now).pipe(
    withSqliteStore({ file }),
    Effect.orElseSucceed(() => false),
  );
  if (claimed) {
    yield* runDetached();
  }
});

const suggestOnce = Effect.fn("suggestOnce")(function* suggestOnce(
  dataDirectory: string,
  request: Request,
) {
  const context = yield* Layer.build(koganeClientLayer(dataDirectory));
  const client = Context.get(context, KoganeClient);
  return yield* client.Suggest(request);
}, Effect.scoped);

const restartServer = Effect.fn("restartServer")(function* restartServer(dataDirectory: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  yield* Effect.ignore(fs.remove(path.join(dataDirectory, ENDPOINT_FILE)));
  yield* startServer(dataDirectory);
  return NO_SUGGESTIONS;
});

const askServer = Effect.fn("askServer")(function* askServer(
  dataDirectory: string,
  request: Request,
) {
  const found = yield* suggestOnce(dataDirectory, request).pipe(
    Effect.timeoutOption(ANSWER_LIMIT),
    Effect.catchTag("RpcClientError", () => Effect.asSome(restartServer(dataDirectory))),
  );
  return Option.getOrElse(found, () => NO_SUGGESTIONS);
});

/** @internal */
export const ask = Effect.fn("ask")(function* ask(dataDirectory: string, request: Request) {
  const path = yield* Path.Path;
  const endpointFile = path.join(dataDirectory, ENDPOINT_FILE);
  const alive = yield* youngerThan(endpointFile, Duration.sum(IDLE_LIMIT, START_GRACE));
  if (!alive) {
    yield* startServer(dataDirectory);
    return Option.none<string>();
  }
  const suggestions = yield* askServer(dataDirectory, request);
  return pipe(
    Option.liftPredicate(suggestions, Arr.isReadonlyArrayNonEmpty),
    Option.map(suggestionsText),
  );
});
