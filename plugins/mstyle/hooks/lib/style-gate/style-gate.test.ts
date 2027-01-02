import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, Option, Path } from "effect";

import { STYLE_REASON } from "./require-style.ts";
import { USECASE_REASON } from "./require-usecase.ts";
import { unreadReason } from "./style-gate.ts";

layer(nodeServices)("unreadReason", (test) => {
  test.effect("asks for the style skill, then for a use case before a file changes", () =>
    Effect.gen(function* asksInOrder() {
      const path = yield* Path.Path;
      const call = { session_id: `test-gate-${process.pid}`, transcript_path: "/none.jsonl" };
      const usecase = path.resolve(import.meta.dirname, "../../../skills/music/usecases");
      const edit = { ...call, tool_name: "Edit", tool_input: { file_path: "/r/a.ts" } };
      const answers = yield* Effect.forEach(
        [
          edit,
          { ...call, tool_name: "Skill", tool_input: { skill: "mstyle:mstyle" } },
          edit,
          { ...call, tool_name: "Read", tool_input: { file_path: `${usecase}/none.md` } },
          edit,
          {
            ...call,
            tool_name: "Bash",
            tool_input: { command: "cat skills/mstyle/usecases/fix-bug.md" },
          },
          edit,
        ],
        unreadReason,
        { concurrency: 1 },
      );

      expect(answers).toStrictEqual([
        Option.some(STYLE_REASON),
        Option.none(),
        Option.some(USECASE_REASON),
        Option.none(),
        Option.some(USECASE_REASON),
        Option.none(),
        Option.none(),
      ]);
    }),
  );
});
