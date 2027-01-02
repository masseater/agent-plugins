import { expect, layer } from "@effect/vitest";
import { Effect } from "effect";

import { hasUnread } from "./has-unread.server.ts";
import { readReplies } from "./read-replies.server.ts";
import { reportRequest, takeRequest } from "./work.server.ts";

const { prepared, send, taken } = holonTest;

layer(holonTest.layer)("asking whether something is unread", (it) => {
  it.effect("is true for a worker until somebody takes the request", () =>
    Effect.gen(function* untaken() {
      yield* prepared;
      const before = yield* hasUnread("one");
      const { id } = yield* send();
      const waiting = yield* Effect.forEach(["one", "two", "boss", "nobody"], hasUnread, {
        concurrency: 1,
      });
      yield* takeRequest({ as: "two", id });
      const after = yield* hasUnread("one");

      expect(before).toBe(false);
      expect(waiting).toStrictEqual([true, true, false, false]);
      expect(after).toBe(false);
    }),
  );

  it.effect("is true for a director until it passes the last of the replies", () =>
    Effect.gen(function* unread() {
      const report = yield* taken;
      yield* reportRequest({ ...report, text: "Going" });
      const before = yield* hasUnread("boss");
      const { last } = yield* readReplies({ as: "boss" });
      yield* readReplies({ as: "boss", after: last });
      const after = yield* hasUnread("boss");

      expect([before, after]).toStrictEqual([true, false]);
    }),
  );
});
