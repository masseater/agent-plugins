import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect, Option, pipe } from "effect";

import { checkTarget, groupsFor, targetFiles } from "./target.ts";
import type { Unit } from "./units.ts";

/** @hime5 cross-similar-code.similar-code-target-test.full-bin */
const FULL_BIN = 700;

const unit = (repo: string, file: string): Unit => ({
  repo,
  dir: "",
  shallow: false,
  files: [file],
});

/** @hime5 cross-similar-code.similar-code-target-test.units */
const units = [unit("a", "x.ts"), unit("b", "y.ts"), unit("c", "z.ts")];

const reposFor = (target: Option.Option<string>): readonly string[] => {
  const counted = pipe(
    units,
    Arr.map((one) => ({ unit: one, count: FULL_BIN })),
  );
  return pipe(
    groupsFor(target, counted),
    Arr.map((group) =>
      pipe(
        group,
        Arr.map(({ repo }) => repo),
        Arr.join("+"),
      ),
    ),
  );
};

describe("groupsFor", () => {
  it("compares every pair of checkouts without a target", () => {
    expect(reposFor(Option.none())).toStrictEqual(["a+b", "a+c", "b+c"]);
  });

  it("leaves out the pairs that the target is not in", () => {
    expect(reposFor(Option.some("b"))).toStrictEqual(["b+a", "b+c"]);
  });
});

describe("targetFiles", () => {
  it("names the target's files from the folder that holds the copies", () => {
    expect(targetFiles(Option.some("b"), units)).toStrictEqual(["b/y.ts"]);
    expect(targetFiles(Option.none(), units)).toStrictEqual([]);
  });
});

describe("checkTarget", () => {
  it.effect("fails for a name that no checkout has", () =>
    Effect.gen(function* missing() {
      yield* checkTarget({ repos: "clones", target: Option.some("a") }, units);
      yield* checkTarget({ repos: "clones", target: Option.none() }, units);
      const failure = yield* Effect.flip(
        checkTarget({ repos: "clones", target: Option.some("d") }, units),
      );

      expect(failure.message).toBe("clones has no checkout named d with source files");
    }),
  );
});
