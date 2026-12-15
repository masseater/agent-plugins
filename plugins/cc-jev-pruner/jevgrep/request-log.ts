import { Clock, DateTime, Effect, FileSystem, Path, Ref } from "effect";

import { REQUEST_LOG_DIR, REQUEST_LOG_IGNORE, requestLine, estimateTokens } from "#hooks/index.ts";
import type { RequestTally } from "#hooks/index.ts";

/** @hime5 cc-jev-pruner.jevgrep-request-log.none */
const NONE = 0;
/** @hime5 cc-jev-pruner.jevgrep-request-log.one */
const ONE = 1;
/** @hime5 cc-jev-pruner.jevgrep-request-log.hook */
const HOOK = "jevgrep";
/** @hime5 cc-jev-pruner.jevgrep-request-log.log */
const LOG = "jevgrep.jsonl";
/** @hime5 cc-jev-pruner.jevgrep-request-log.rotated */
const ROTATED = "jevgrep.1.jsonl";
/** @hime5 cc-jev-pruner.jevgrep-request-log.max-bytes */
const MAX_BYTES = 1_048_576;

export const makeSent: Effect.Effect<Ref.Ref<RequestTally>> = Ref.make({
  requests: NONE,
  tokens: NONE,
});

export const countSent = (sent: Ref.Ref<RequestTally>, body: string): Effect.Effect<void> =>
  Ref.update(sent, (tally) => ({
    requests: tally.requests + ONE,
    tokens: tally.tokens + estimateTokens(body),
  }));

const rotated = Effect.fn("rotated")(function* rotated(log: string, older: string) {
  const fs = yield* FileSystem.FileSystem;
  const size = yield* fs.stat(log).pipe(
    Effect.map((info) => Number(info.size)),
    Effect.orElseSucceed(() => NONE),
  );
  if (size > MAX_BYTES) {
    yield* fs.rename(log, older).pipe(Effect.ignore);
  }
});

const appended = Effect.fn("appended")(function* appended(projectDir: string, line: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  yield* fs.makeDirectory(path.join(projectDir, REQUEST_LOG_DIR), { recursive: true });
  const ignore = path.join(projectDir, REQUEST_LOG_IGNORE);
  if (!(yield* fs.exists(ignore))) {
    yield* fs.writeFileString(ignore, "*\n");
  }
  const log = path.join(projectDir, REQUEST_LOG_DIR, LOG);
  yield* rotated(log, path.join(projectDir, REQUEST_LOG_DIR, ROTATED));
  yield* fs.writeFileString(log, line, { flag: "a" });
});

/** @internal */
export const writeRequestLog = Effect.fn("writeRequestLog")(function* writeRequestLog(
  projectDir: string,
  model: string,
  sent: Ref.Ref<RequestTally>,
) {
  const tally = yield* Ref.get(sent);
  if (tally.requests === NONE) {
    return;
  }
  const millis = yield* Clock.currentTimeMillis;
  const at = DateTime.formatIso(DateTime.makeUnsafe(millis));
  yield* appended(projectDir, requestLine({ at, hook: HOOK, model, ...tally })).pipe(Effect.ignore);
});
