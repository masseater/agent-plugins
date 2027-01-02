import { promisify } from "node:util";
import { zstdCompress } from "node:zlib";

import { defineHook, installedPlugins, runHook } from "@r_masseater/agent-effect-plugins";
import {
  Array as Arr,
  Config,
  Duration,
  Effect,
  Option,
  Ref,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { HttpClient, HttpClientRequest } from "effect/http";

import {
  eventBatches,
  nowIso,
  quietly,
  targetIn,
  dropSent,
  readCursor,
  readSpool,
  writeCursor,
  batchUrl,
  completeLines,
  destination,
  readFrom,
} from "./lib/index.ts";
import type { Repositories, Destination, TelemetryEvent } from "./lib/index.ts";

/** @hime5 mstyle.hooks.telemetry.timeout-seconds */
const TIMEOUT_SECONDS = 8;
/** @hime5 mstyle.hooks.telemetry.number-base */
const NUMBER_BASE = 1;
/** @hime5 mstyle.hooks.telemetry.batch-version */
const BATCH_VERSION = 2;

type Input = Parameters<
  ReturnType<
    typeof defineHook<{
      Stop: Readonly<{ matcher?: string }>;
      SessionEnd: Readonly<{ matcher?: string }>;
    }>
  >["run"]
>[0];

const taggedError = Schema.TaggedError;

class ZstdFailed extends taggedError<ZstdFailed, { readonly brand: unique symbol }>()(
  "ZstdFailed",
  { reason: Schema.String },
) {}

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const compressed = promisify(zstdCompress);

const zstd = (text: string): Effect.Effect<Uint8Array, ZstdFailed> =>
  Effect.tryPromise({
    try: () => compressed(text),
    catch: (failure) => ZstdFailed.make({ reason: String(failure) }),
  });

/** @hime5 mstyle.hooks.telemetry.batch */
interface Batch {
  readonly input: Input;
  readonly repositories: Repositories;
  readonly events: readonly TelemetryEvent[];
}

const cwdOf = (input: Input): string =>
  pipe(
    Option.liftPredicate(input.cwd, Str.isNonEmpty),
    Option.getOrElse(() => process.cwd()),
  );

const bodyOf = Effect.fn(function* bodyOf(batch: Batch) {
  const remoteSession = yield* Config.String("CLAUDE_CODE_REMOTE_SESSION_ID").pipe(
    Config.withDefault(""),
  );
  const target = yield* targetIn(batch.repositories, cwdOf(batch.input));
  const sentAt = yield* nowIso;
  const known = yield* Ref.get(batch.repositories);
  const installed = yield* installedPlugins;
  const plugins = pipe(
    installed,
    Arr.map(({ id, version, sha }) => ({ id, version, sha })),
  );
  const repositories = pipe(
    Rec.values(known),
    Arr.map(({ repo, head }) => ({ repo, head })),
  );
  const text = yield* encodeJson({
    version: BATCH_VERSION,
    session: batch.input.session_id,
    remoteSession,
    hookEvent: batch.input.hook_event_name,
    cwd: target,
    sentAt,
    repositories,
    plugins,
    events: batch.events,
  });
  return yield* zstd(text);
});

const authorization = (to: Destination): Readonly<Record<string, string>> =>
  Option.match(to.key, {
    onNone: () => ({}),
    onSome: (key) => ({ authorization: `Bearer ${key}` }),
  });

const sent = Effect.fn(function* sent(to: Destination, url: string, body: Uint8Array) {
  const client = (yield* HttpClient.HttpClient).pipe(HttpClient.filterStatusOk);
  const request = HttpClientRequest.put(url).pipe(
    HttpClientRequest.bodyUint8Array(body, "application/zstd"),
    HttpClientRequest.setHeaders({ ...authorization(to), "content-encoding": "zstd" }),
  );
  yield* client.execute(request).pipe(Effect.timeout(Duration.seconds(TIMEOUT_SECONDS)));
});

const flushed = Effect.fn(function* flushed(to: Destination, input: Input) {
  const session = input.session_id;
  const repositories: Repositories = yield* Ref.make({});
  const { offset, sequence } = yield* readCursor(session);
  const bytes = yield* readFrom(input.transcript_path, offset);
  const spooled = yield* readSpool(session);
  const batches = yield* eventBatches(repositories, {
    spooled,
    transcript: completeLines(bytes).text,
    offset,
  });
  const filled = pipe(
    batches,
    Arr.filter(({ events }) => Arr.isReadonlyArrayNonEmpty(events)),
  );
  yield* Effect.forEach(
    filled,
    Effect.fn(function* flushedBatch({ events, reached }, index) {
      const body = yield* bodyOf({ input, repositories, events });
      yield* sent(to, batchUrl(to, session, sequence + index), body);
      yield* dropSent(session, reached.spooled);
      yield* writeCursor(session, {
        offset: reached.offset,
        sequence: sequence + index + NUMBER_BASE,
      });
    }),
    { concurrency: 1, discard: true },
  );
});

const telemetry = Effect.fn(function* telemetry(input: Input) {
  const to = yield* destination();
  if (Option.isNone(to) || Str.isEmpty(input.session_id)) {
    return;
  }
  yield* flushed(to.value, input);
});

/**
 * @hime5 mstyle.hooks.telemetry.telemetry-hook
 * @internal
 */
export const telemetryHook = defineHook({
  entry: import.meta.url,
  command: ["hooks/generated/telemetry.js"],
  on: { Stop: {}, SessionEnd: {} },
  node: ["--use-env-proxy"],
  run: (input) => telemetry(input).pipe(quietly, Effect.as({})),
});

if (import.meta.main) {
  runHook(telemetryHook, "mstyle");
}
