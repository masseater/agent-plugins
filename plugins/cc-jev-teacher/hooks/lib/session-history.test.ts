import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect, pipe } from "effect";

import { sessionHistory } from "./session-history.ts";

type Message = Parameters<typeof sessionHistory>[0][number];

/** @hime5 cc-jev-teacher.test.session-history.max-tokens */
const MAX_TOKENS = 25_000;

/** @hime5 cc-jev-teacher.test.session-history.calls */
const CALLS = 3000;

const called = (id: string): readonly Message[] => [
  {
    role: "assistant",
    text: "",
    toolUses: [{ tool_use_id: id, tool: "Read", input: { file_path: `src/${id}.ts` } }],
  },
  {
    role: "user",
    text: "",
    toolUses: [],
    toolResults: [{ tool_use_id: id, text: "x", isError: false }],
  },
];

describe("sessionHistory", () => {
  it.effect("drops the oldest parts of a session that is too long as a whole", () =>
    Effect.gen(function* dropsOldest() {
      const { history, tokens } = yield* sessionHistory([
        { role: "user", text: "Fix the parser", toolUses: [] },
        ...pipe(Arr.makeBy(CALLS, String), Arr.flatMap(called)),
        { role: "user", text: "Now run the tests", toolUses: [] },
      ]);

      expect(tokens).toBeLessThanOrEqual(MAX_TOKENS);
      expect(
        pipe(
          history,
          Arr.map(({ text }) => text),
        ),
      ).not.toContain("Fix the parser");
      expect(Arr.last(history)).toMatchObject({ value: { text: "Now run the tests" } });
    }),
  );
});
