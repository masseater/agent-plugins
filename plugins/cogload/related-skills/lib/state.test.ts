import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect } from "effect";

import { readShown, recordShown } from "./state.ts";
import { temporaryStore } from "./store.test-helper.ts";

layer(nodeServices)("state", (test) => {
  test.effect("remembers shown skills per session", () =>
    Effect.gen(function* remembers() {
      const before = yield* readShown("s/1");
      yield* recordShown("s/1", new Set(["db"]));
      const after = yield* readShown("s/1");
      const other = yield* readShown("other");

      expect([before, after, other]).toStrictEqual([new Set(), new Set(["db"]), new Set()]);
    }).pipe(Effect.provide([temporaryStore])),
  );
});
