import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, Ref, String as Str, pipe } from "effect";

import { MOST_BYTES, eventBatches } from "./telemetry-batches.ts";

/** @hime5 mstyle.hooks.lib.telemetry-batches.test.oversized-length */
const OVERSIZED_LENGTH = 2_500_000;
/** @hime5 mstyle.hooks.lib.telemetry-batches.test.listing */
const LISTING = '{"type":"attachment","attachment":{"type":"skill_listing","names":["a"]}}';
/** @hime5 mstyle.hooks.lib.telemetry-batches.test.other-line */
const OTHER_LINE = '{"type":"user","message":{"content":"日本語"}}';
/** @hime5 mstyle.hooks.lib.telemetry-batches.test.start */
const START = 10;

const skillLine = (name: string): string => `{"at":"t","kind":"skill","name":"${name}"}`;

layer(nodeServices)("eventBatches", (test) => {
  test.effect("sends a small turn as one batch that reaches the end of both sources", () =>
    Effect.gen(function* oneBatch() {
      const repositories = yield* Ref.make({});
      const transcript = `${LISTING}\n${OTHER_LINE}\n`;
      const batches = yield* eventBatches(repositories, {
        spooled: [{ id: 7, line: skillLine("mstyle") }],
        transcript,
        offset: START,
      });

      expect(batches).toMatchObject([
        {
          events: [
            { at: "t", kind: "skill", name: "mstyle" },
            { kind: "skills_offered", names: ["a"] },
          ],
          reached: { spooled: 7, offset: START + new TextEncoder().encode(transcript).length },
        },
      ]);
    }),
  );
});

layer(nodeServices)("eventBatches: a long turn", (test) => {
  test.effect("cuts a long turn so that no batch passes the limit", () =>
    Effect.gen(function* cuts() {
      const repositories = yield* Ref.make({});
      const long = Str.repeat(OVERSIZED_LENGTH)("a");
      const batches = yield* eventBatches(repositories, {
        spooled: [
          { id: 1, line: skillLine(long) },
          { id: 2, line: skillLine(long) },
          { id: 3, line: skillLine("b") },
        ],
        transcript: `${LISTING}\n`,
        offset: START,
      });
      const reached = pipe(
        batches,
        Arr.map((batch) => batch.reached),
      );
      const sizes = pipe(
        batches,
        Arr.map(({ bytes }) => bytes <= MOST_BYTES),
      );

      expect(reached).toStrictEqual([
        { spooled: 1, offset: START },
        { spooled: 3, offset: START + `${LISTING}\n`.length },
      ]);
      expect(sizes).toStrictEqual([true, true]);
    }),
  );
});
