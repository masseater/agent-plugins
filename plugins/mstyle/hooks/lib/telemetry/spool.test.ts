import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, Option, pipe } from "effect";

import { append, dropSent, readCursor, readSpool, writeCursor } from "./spool.ts";
import type { SpooledLine } from "./spool.ts";

/** @hime5 mstyle.hooks.lib.spool.test.earlier-record */
const EARLIER_RECORD = { count: 1 };
/** @hime5 mstyle.hooks.lib.spool.test.later-record */
const LATER_RECORD = { count: 2 };

/** @hime5 mstyle.hooks.lib.spool.test.nothing */
const NOTHING = 0;

const lastOf = (rows: readonly SpooledLine[]): number =>
  Option.match(Arr.last(rows), { onNone: () => NOTHING, onSome: ({ id }) => id });

const linesOf = (rows: readonly SpooledLine[]): readonly string[] =>
  pipe(
    rows,
    Arr.map(({ line }) => line),
  );

const sendTwice = Effect.fn(function* sendTwice(session: string) {
  yield* append(session, EARLIER_RECORD);
  const sent = yield* readSpool(session);
  yield* append(session, LATER_RECORD);
  yield* dropSent(session, lastOf(sent));
  const kept = yield* readSpool(session);
  yield* dropSent(session, lastOf(kept));
  const emptied = yield* readSpool(session);
  return [linesOf(kept), linesOf(emptied)] as const;
});

layer(nodeServices)("spool", (test) => {
  test.effect("drops only what was sent and keeps what arrived while sending", () =>
    Effect.gen(function* drops() {
      const session = `test-spool-${process.pid}`;
      const result = yield* sendTwice(session);

      expect(result).toStrictEqual([['{"count":2}'], []]);
    }),
  );

  test.effect("keeps the cursor of a session and starts other sessions at zero", () =>
    Effect.gen(function* cursor() {
      const session = `test-cursor-${process.pid}`;
      yield* writeCursor(session, { offset: 10, sequence: 2 });
      const saved = yield* readCursor(session);
      const other = yield* readCursor(`${session}-other`);

      expect({ saved, other }).toStrictEqual({
        saved: { offset: 10, sequence: 2 },
        other: { offset: 0, sequence: 0 },
      });
    }),
  );
});
