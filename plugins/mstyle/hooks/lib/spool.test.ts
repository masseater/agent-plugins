import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect } from "effect";

import { append, dropSent, readCursor, readSpool, writeCursor } from "./spool.ts";

/** @hime5 mstyle.hooks.lib.spool.test.first */
const FIRST = { count: 1 };
/** @hime5 mstyle.hooks.lib.spool.test.second */
const SECOND = { count: 2 };

const sendTwice = Effect.fn("sendTwice")(function* sendTwice(session: string) {
  yield* append(session, FIRST);
  const sent = yield* readSpool(session);
  yield* append(session, SECOND);
  yield* dropSent(session, sent);
  const kept = yield* readSpool(session);
  yield* dropSent(session, kept);
  const emptied = yield* readSpool(session);
  return [kept.text, emptied.text] as const;
});

layer(nodeServices)("spool", (test) => {
  test.effect("drops only what was sent and keeps what arrived while sending", () =>
    Effect.gen(function* drops() {
      const session = `test-spool-${process.pid}`;
      const result = yield* sendTwice(session);

      expect(result).toStrictEqual(['{"count":2}\n', ""]);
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
