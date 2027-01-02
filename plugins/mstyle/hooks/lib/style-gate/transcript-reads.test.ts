import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, Path } from "effect";

import { readsInTranscript } from "./transcript-reads.ts";

const skillCall = (skill: string): string =>
  `{"type":"assistant","message":{"content":[{"type":"tool_use","id":"s","name":"Skill","input":{"skill":"${skill}"}}]}}`;

const readCall = (file: string): string =>
  `{"type":"assistant","message":{"content":[{"type":"tool_use","id":"r","name":"Read","input":{"file_path":"${file}"}}]}}`;

const transcriptOf = (lines: readonly string[]): string => `${Arr.join(lines, "\n")}\n`;

layer(nodeServices)("readsInTranscript", (test) => {
  test.effect("finds the entry skill call and a use case read in the transcript", () =>
    Effect.gen(function* findsReads() {
      const path = yield* Path.Path;
      const usecase = path.resolve(
        import.meta.dirname,
        "../../../skills/mstyle/usecases/fix-bug.md",
      );
      const found = yield* readsInTranscript(
        transcriptOf([skillCall("mstyle:mstyle"), readCall(usecase)]),
      );

      expect(found).toStrictEqual({ style: true, usecase: true });
    }),
  );

  test.effect("does not count another skill of the plugin as the entry skill", () =>
    Effect.gen(function* ignoresOtherSkills() {
      const found = yield* readsInTranscript(
        transcriptOf([
          skillCall("mstyle:project-operations"),
          readCall("/x/skills/mstyle/SKILL.md"),
        ]),
      );

      expect(found).toStrictEqual({ style: false, usecase: false });
    }),
  );

  test.effect("finds the entry skill inside a multi-skill lookup_skills call", () =>
    Effect.gen(function* findsMulti() {
      const multi =
        '{"type":"assistant","message":{"content":[{"type":"tool_use","id":"s","name":"lookup_skills","input":{"skill_names":["cognitive-load","mstyle:mstyle"]}}]}}';
      const found = yield* readsInTranscript(transcriptOf([multi]));

      expect(found).toStrictEqual({ style: true, usecase: false });
    }),
  );
});
