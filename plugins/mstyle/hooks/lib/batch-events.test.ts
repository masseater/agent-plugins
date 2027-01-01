import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, Ref } from "effect";

import { batchEvents } from "./batch-events.ts";

/** @hime5 mstyle.hooks.lib.batch-events.test.spool */
const SPOOL = [
  '{"at":"t1","kind":"tool","tool":"Read","paths":["/none/a.ts"],"cwd":"/none"}',
  '{"at":"t2","kind":"skill","name":"mstyle"}',
  "broken",
].join("\n");

/** @hime5 mstyle.hooks.lib.batch-events.test.transcript */
const TRANSCRIPT =
  '{"type":"attachment","attachment":{"type":"instructions","files":[{"path":"/none/CLAUDE.md"}]}}\n';

layer(nodeServices)("batchEvents", (test) => {
  test.effect("joins what the hooks spooled with what the transcript shows", () =>
    Effect.gen(function* joins() {
      const repositories = yield* Ref.make({});
      const events = yield* batchEvents(repositories, SPOOL, TRANSCRIPT);

      expect(events).toStrictEqual([
        { at: "t1", kind: "tool", tool: "Read", targets: [{ path: "/none/a.ts" }] },
        { at: "t2", kind: "skill", name: "mstyle" },
        { kind: "instructions", targets: [{ path: "/none/CLAUDE.md" }] },
      ]);
    }),
  );
});
