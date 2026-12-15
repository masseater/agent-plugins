import { jsonText } from "./backend.js";
import { Engine, log, now } from "./engine.js";
import { estimateTokens } from "./tokens.js";
import { DateTime, Effect, Ref, String as Str } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-request-log.request-log-dir */
export const REQUEST_LOG_DIR = ".claude/cc-jev-teacher";
/** @hime5 cc-jev-pruner.hooks-request-log.request-log */
export const REQUEST_LOG = `${REQUEST_LOG_DIR}/hooks.jsonl`;
/** @hime5 cc-jev-pruner.hooks-request-log.request-log-ignore */
export const REQUEST_LOG_IGNORE = `${REQUEST_LOG_DIR}/.gitignore`;
/** @hime5 cc-jev-pruner.hooks-request-log.max-log-chars */
const MAX_LOG_CHARS = 1_048_576;
/** @hime5 cc-jev-pruner.hooks-request-log.none */
const NONE = 0;
/** @hime5 cc-jev-pruner.hooks-request-log.one */
const ONE = 1;

/** @hime5 cc-jev-pruner.hooks-request-log.request-tally */
export interface RequestTally {
  readonly requests: number;
  readonly tokens: number;
}

/** @hime5 cc-jev-pruner.hooks-request-log.tally */
export type Tally = Ref.Ref<RequestTally>;

export const makeTally: Effect.Effect<Tally> = Ref.make({ requests: NONE, tokens: NONE });

export const counted = (tally: Tally, body: string): Effect.Effect<void> =>
  Ref.update(tally, (sent) => ({
    requests: sent.requests + ONE,
    tokens: sent.tokens + estimateTokens(body),
  }));

/** @hime5 cc-jev-pruner.hooks-request-log.request-line */
export interface RequestLine extends RequestTally {
  readonly at: string;
  readonly hook: string;
  readonly model: string;
}

export const requestLine = (line: RequestLine): string => `${jsonText(line)}\n`;

export const appendedLog = (previous: string, line: string): string =>
  `${Str.takeRight(MAX_LOG_CHARS)(previous)}${line}`;

/** @hime5 cc-jev-pruner.hooks-request-log.write-attempts */
const WRITE_ATTEMPTS = 8;

/** @hime5 cc-jev-pruner.hooks-request-log.absent */
const ABSENT = 0;

/** @hime5 cc-jev-pruner.hooks-request-log.held-log */
interface HeldLog {
  readonly version: number;
  readonly text: string;
}

const heldLog = Effect.fn("heldLog")(function* heldLog() {
  const engine = yield* Engine;
  const present = yield* Effect.promise(() => engine.exists(REQUEST_LOG));
  if (!present) {
    return { version: ABSENT, text: "" } satisfies HeldLog;
  }
  const info = yield* Effect.promise(() => engine.stat(REQUEST_LOG));
  const text = yield* Effect.promise(() => engine.read(REQUEST_LOG));
  return { version: info.version ?? ABSENT, text } satisfies HeldLog;
});

const appendedOnce = Effect.fn("appendedOnce")(function* appendedOnce(line: string) {
  const engine = yield* Engine;
  const held = yield* heldLog();
  const written = yield* Effect.promise(() =>
    engine.writeIf(REQUEST_LOG, appendedLog(held.text, line), held.version),
  );
  return written.isSet;
});

const appendLine = Effect.fn("appendLine")(function* appendLine(line: string) {
  const engine = yield* Engine;
  const ignored = yield* Effect.promise(() => engine.exists(REQUEST_LOG_IGNORE));
  if (!ignored) {
    yield* Effect.promise(() => engine.write(REQUEST_LOG_IGNORE, "*\n"));
  }
  const written = yield* appendedOnce(line).pipe(
    Effect.repeat({ until: (isSet) => isSet, times: WRITE_ATTEMPTS }),
  );
  if (!written) {
    yield* log("request log not written");
  }
});

export const writeRequestLog = Effect.fn("writeRequestLog")(function* writeRequestLog(
  hook: string,
  model: string,
  tally: Tally,
) {
  const sent = yield* Ref.get(tally);
  if (sent.requests === NONE) {
    return;
  }
  const at = yield* now();
  const line = requestLine({
    at: DateTime.formatIso(DateTime.makeUnsafe(at)),
    hook,
    model,
    ...sent,
  });
  yield* appendLine(line).pipe(Effect.catchDefect(() => log("request log not written")));
});
