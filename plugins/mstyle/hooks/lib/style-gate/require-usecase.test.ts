import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { describe, expect, it, layer } from "@effect/vitest";
import { Effect, Option, Path } from "effect";

import {
  USECASE_REASON,
  readsUsecase,
  usecaseFilesIn,
  usecaseRequirement,
} from "./require-usecase.ts";

/** @hime5 mstyle.hooks.lib.require-usecase.test.usecase */
const USECASE = "skills/mstyle/usecases/fix-bug.md";

const reads = Effect.fn(function* reads(toolName: string, toolInput: unknown) {
  return yield* readsUsecase(usecaseFilesIn(toolName, toolInput));
});

layer(nodeServices)("readsUsecase", (test) => {
  test.effect("sees the call that reads a use case of any skill of the plugin", () =>
    Effect.gen(function* seesUsecases() {
      const path = yield* Path.Path;
      const root = path.resolve(import.meta.dirname, "../../..");
      const answers = yield* Effect.all(
        [
          reads("Read", { file_path: path.join(root, USECASE) }),
          reads("Read", { file_path: path.join(root, "skills/writing/usecases/readme-md.md") }),
          reads("Bash", { command: `sed -n 1,40p ${path.join(root, USECASE)}` }),
          reads("Bash", { command: `cd ${root} && cat ${USECASE}` }),
        ],
        { concurrency: 1 },
      );

      expect(answers).toStrictEqual([true, true, true, true]);
    }),
  );

  test.effect("ignores a use case that does not exist, other files and other tools", () =>
    Effect.gen(function* ignoresOthers() {
      const path = yield* Path.Path;
      const root = path.resolve(import.meta.dirname, "../../..");
      const answers = yield* Effect.all(
        [
          reads("Read", { file_path: path.join(root, "skills/mstyle/usecases/none.md") }),
          reads("Read", { file_path: `/x/${USECASE}` }),
          reads("Read", { file_path: path.join(root, "skills/mstyle/SKILL.md") }),
          reads("Read", { file_path: path.join(root, "skills/mstyle/references/now.md") }),
          reads("Edit", { file_path: path.join(root, USECASE) }),
        ],
        { concurrency: 1 },
      );

      expect(answers).toStrictEqual([false, false, false, false, false]);
    }),
  );
});

describe("usecaseRequirement", () => {
  it("blocks file changes until a use case is read", () => {
    expect(usecaseRequirement("Edit", false)).toStrictEqual(Option.some(USECASE_REASON));
    expect(usecaseRequirement("Write", false)).toStrictEqual(Option.some(USECASE_REASON));
    expect(usecaseRequirement("Edit", true)).toStrictEqual(Option.none());
  });

  it("lets reading and other tools through", () => {
    expect(usecaseRequirement("Read", false)).toStrictEqual(Option.none());
    expect(usecaseRequirement("Bash", false)).toStrictEqual(Option.none());
  });
});
