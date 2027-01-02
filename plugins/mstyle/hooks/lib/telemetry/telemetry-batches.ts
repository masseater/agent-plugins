import { Array as Arr, Effect, Ref, Schema, String as Str, pipe } from "effect";

import { batchEvents } from "./batch-events.ts";
import type { Repositories } from "./repositories.ts";
import type { SpooledLine } from "./spool.ts";
import type { TelemetryEvent } from "./telemetry.ts";

/** @hime5 mstyle.hooks.lib.telemetry-batches.most-bytes */
export const MOST_BYTES = 4_194_304;
/** @hime5 mstyle.hooks.lib.telemetry-batches.nothing */
const NOTHING = 0;
/** @hime5 mstyle.hooks.lib.telemetry-batches.newline-bytes */
const NEWLINE_BYTES = 1;

/** @hime5 mstyle.hooks.lib.telemetry-batches.progress */
export interface Progress {
  readonly spooled: number;
  readonly offset: number;
}

/** @hime5 mstyle.hooks.lib.telemetry-batches.event-batch */
export interface EventBatch {
  readonly events: readonly TelemetryEvent[];
  readonly bytes: number;
  readonly reached: Progress;
}

/** @hime5 mstyle.hooks.lib.telemetry-batches.source */
export interface Source {
  readonly spooled: readonly SpooledLine[];
  readonly transcript: string;
  readonly offset: number;
}

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

const bytesOf = (text: string): number => new TextEncoder().encode(text).length;

const joined = (batches: readonly EventBatch[], piece: EventBatch): readonly EventBatch[] =>
  Arr.matchRight(batches, {
    onEmpty: () => [piece],
    onNonEmpty: (before, last) => {
      if (last.bytes > NOTHING && last.bytes + piece.bytes > MOST_BYTES) {
        return [...batches, piece];
      }
      if (Arr.isReadonlyArrayEmpty(piece.events)) {
        return [...before, { ...last, reached: piece.reached }];
      }
      return [
        ...before,
        {
          events: [...last.events, ...piece.events],
          bytes: last.bytes + piece.bytes,
          reached: piece.reached,
        },
      ];
    },
  });

/** @internal */
export const eventBatches = Effect.fn(function* eventBatches(
  repositories: Repositories,
  { spooled, transcript, offset }: Source,
) {
  const progress = yield* Ref.make<Progress>({ spooled: NOTHING, offset });
  const pieceOf = Effect.fn(function* pieceOf(
    [spool, lines]: readonly [string, string],
    advance: (before: Progress) => Progress,
  ) {
    const events = yield* batchEvents(repositories, spool, lines);
    const text = yield* encodeJson(events);
    const reached = yield* Ref.updateAndGet(progress, advance);
    return { events, bytes: bytesOf(text), reached } satisfies EventBatch;
  });
  const fromSpool = yield* Effect.forEach(
    spooled,
    ({ id, line }) => pieceOf([line, ""], (before) => ({ ...before, spooled: id })),
    { concurrency: 1 },
  );
  const fromTranscript = yield* Effect.forEach(
    pipe(Str.split("\n")(transcript), Arr.dropRight(NEWLINE_BYTES)),
    (line) =>
      pieceOf(["", line], (before) => ({
        ...before,
        offset: before.offset + bytesOf(line) + NEWLINE_BYTES,
      })),
    { concurrency: 1 },
  );
  return Arr.reduce([...fromSpool, ...fromTranscript], Arr.empty<EventBatch>(), joined);
});
