import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, Record as Rec, pipe } from "effect";
import { Digest } from "effect/crypto";

import { NO_SKILLS, scanLines, shaOf } from "./invoked-skills.ts";

/** @hime5 mstyle.hooks.lib.invoked-skills.test.called */
const CALLED =
  '{"type":"assistant","message":{"content":[{"type":"tool_use","id":"a","name":"Skill","input":{"skill":"demo:rule"}}]}}';
/** @hime5 mstyle.hooks.lib.invoked-skills.test.loaded */
const LOADED = String.raw`{"type":"user","isMeta":true,"uuid":"m","sourceToolUseID":"a","message":{"content":"Base directory for this skill: /p/demo/skills/rule\n\n# rule"}}`;

const boundary = (uuids: string): string =>
  `{"type":"system","subtype":"compact_boundary","compactMetadata":{"preservedMessages":{"uuids":[${uuids}]}}}`;

const skillsAfter = Effect.fn(function* skillsAfter(lines: readonly string[]) {
  const state = yield* scanLines(NO_SKILLS, Arr.join(lines, "\n"));
  return pipe(
    Rec.values(state.skills),
    Arr.map(({ name, delivered }) => [name, delivered ?? "dropped"]),
  );
});

layer(Digest.layerWebCrypto)("scanLines", (test) => {
  test.effect("remembers the text of a called skill until a compaction drops it", () =>
    Effect.gen(function* remembers() {
      const sha = yield* shaOf("# rule");
      const loaded = yield* skillsAfter([CALLED, LOADED]);
      const kept = yield* skillsAfter([CALLED, LOADED, boundary('"m"')]);
      const dropped = yield* skillsAfter([CALLED, LOADED, boundary("")]);

      expect({ loaded, kept, dropped }).toStrictEqual({
        loaded: [["demo:rule", sha]],
        kept: [["demo:rule", sha]],
        dropped: [["demo:rule", "dropped"]],
      });
    }),
  );
});
