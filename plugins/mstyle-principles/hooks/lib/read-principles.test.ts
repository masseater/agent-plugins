import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect } from "effect";

import { readPrinciples, recordPrinciple } from "./read-principles.ts";

layer(nodeServices)("readPrinciples", (test) => {
  test.effect("keeps what each session and each subagent read apart", () =>
    Effect.gen(function* keepsApart() {
      const reader = { session_id: `test-principles-${process.pid}` };
      const subagent = { ...reader, agent_id: "a" };
      yield* recordPrinciple(reader, "/r/PRINCIPLE.md");
      yield* recordPrinciple(reader, "/r/PRINCIPLE.md");
      yield* recordPrinciple({ session_id: "" }, "/r/PRINCIPLE.md");
      const read = yield* Effect.forEach([reader, subagent, { session_id: "" }], readPrinciples, {
        concurrency: 1,
      });

      expect(read).toStrictEqual([["/r/PRINCIPLE.md"], [], []]);
    }),
  );
});
