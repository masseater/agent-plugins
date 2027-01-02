import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect, pipe } from "effect";

import { binsOf, groupsOf, sourceFiles, split, unitName, warmTargets } from "./units.ts";
import type { Bin, Unit } from "./units.ts";

const unit = (repo: string, files: readonly string[], dir = ""): Unit => ({
  repo,
  dir,
  shallow: false,
  files,
});

/** @hime5 cross-similar-code.similar-code-units-test.functions-per-file */
const FUNCTIONS_PER_FILE = 10;
/** @hime5 cross-similar-code.similar-code-units-test.few */
const FEW = 5;
/** @hime5 cross-similar-code.similar-code-units-test.many */
const MANY = 20;
/** @hime5 cross-similar-code.similar-code-units-test.flat */
const FLAT = 40;
/** @hime5 cross-similar-code.similar-code-units-test.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 cross-similar-code.similar-code-units-test.unit-amount */
const UNIT_AMOUNT = 1;

const filesIn = (count: number, prefix: string): readonly string[] =>
  Arr.makeBy(count, (index) => `${prefix}/f${index}.ts`);

const countByFiles = (part: Unit): Effect.Effect<number> =>
  Effect.succeed(part.files.length * FUNCTIONS_PER_FILE);

describe("sourceFiles", () => {
  it("keeps tracked script sources and drops everything else", () => {
    expect(sourceFiles("a.ts\0README.md\0b/c.tsx\0d.json\0")).toStrictEqual(["a.ts", "b/c.tsx"]);
  });
});

describe("split", () => {
  it("divides a unit by its next directory level and keeps loose files as a shallow unit", () => {
    const parts = split(unit("r", ["a.ts", "libs/x/b.ts", "libs/y/c.ts", "apps/z/d.ts"]));

    expect(
      pipe(
        parts,
        Arr.map((part) => [part.dir, part.shallow, part.files]),
      ),
    ).toStrictEqual([
      ["libs", false, ["libs/x/b.ts", "libs/y/c.ts"]],
      ["apps", false, ["apps/z/d.ts"]],
      ["", true, ["a.ts"]],
    ]);
  });

  it("splits a nested unit one level further", () => {
    const parts = split(unit("r", ["libs/x/b.ts", "libs/y/c.ts"], "libs"));

    expect(
      pipe(
        parts,
        Arr.map((part) => part.dir),
      ),
    ).toStrictEqual(["libs/x", "libs/y"]);
  });
});

describe("warmTargets", () => {
  it.effect("keeps a unit whole when its functions fit in one embedding run", () =>
    Effect.gen(function* fits() {
      const small = unit("r", filesIn(FEW, "x"));
      const targets = yield* warmTargets(small, countByFiles);

      expect(targets).toStrictEqual([small]);
    }),
  );

  it.effect("splits a unit until each part fits, and keeps a part that cannot be split", () =>
    Effect.gen(function* splits() {
      const big = unit("r", [...filesIn(MANY, "libs/a"), ...filesIn(MANY, "libs/b"), "top.ts"]);
      const parts = yield* warmTargets(big, countByFiles);

      expect(
        pipe(
          parts,
          Arr.map((part) => unitName(part)),
        ),
      ).toStrictEqual(["r/libs/a", "r/libs/b", "r (top files)"]);

      const flat = unit(
        "r",
        Arr.makeBy(FLAT, (index) => `f${index}.ts`),
      );
      const whole = yield* warmTargets(flat, countByFiles);

      expect(whole).toStrictEqual([flat]);
    }),
  );
});

/** @hime5 cross-similar-code.similar-code-units-test.largest-unit */
const largestUnit = unit("a", ["x/1.ts"]);
/** @hime5 cross-similar-code.similar-code-units-test.middle-unit */
const middleUnit = unit("b", ["q/1.ts"]);
/** @hime5 cross-similar-code.similar-code-units-test.smallest-unit */
const smallestUnit = unit("c", ["r/1.ts"]);
/** @hime5 cross-similar-code.similar-code-units-test.capacity */
const CAPACITY = 10;

describe("binsOf", () => {
  it("packs the largest units first into the first bin they fit", () => {
    const bins = binsOf(
      [
        { unit: largestUnit, count: FEW },
        { unit: middleUnit, count: CAPACITY - FEW + ADJACENT_OFFSET },
        { unit: smallestUnit, count: FEW - ADJACENT_OFFSET },
      ],
      CAPACITY,
    );

    expect(
      pipe(
        bins,
        Arr.map((bin) => [bin.count, bin.units]),
      ),
    ).toStrictEqual([
      [CAPACITY, [middleUnit, smallestUnit]],
      [FEW, [largestUnit]],
    ]);
  });

  it("keeps a unit over the capacity alone in its own bin", () => {
    const bins = binsOf(
      [
        { unit: largestUnit, count: MANY },
        { unit: middleUnit, count: UNIT_AMOUNT },
      ],
      CAPACITY,
    );

    expect(
      pipe(
        bins,
        Arr.map((bin) => bin.units),
      ),
    ).toStrictEqual([[largestUnit], [middleUnit]]);
  });
});

/** @hime5 cross-similar-code.similar-code-units-test.unrelated-unit */
const unrelatedUnit = unit("d", ["s/1.ts"]);

const aloneInBins = (units: readonly Unit[]): readonly Bin[] =>
  pipe(
    units,
    Arr.map((part) => ({ units: [part], count: FEW })),
  );

const reposCompared = (
  targets: readonly Unit[],
  others: readonly Unit[],
): readonly (readonly string[])[] => {
  const groups = groupsOf(aloneInBins(targets), aloneInBins(others));
  return pipe(
    groups,
    Arr.map((group) =>
      pipe(
        group,
        Arr.map((part) => part.repo),
      ),
    ),
  );
};

describe("groupsOf", () => {
  it("compares a single bin with itself", () => {
    expect(groupsOf([{ units: [largestUnit, middleUnit], count: FEW }], [])).toStrictEqual([
      [largestUnit, middleUnit],
    ]);
  });

  it("compares every pair of bins once when there are only targets", () => {
    expect(reposCompared([largestUnit, middleUnit, smallestUnit], [])).toStrictEqual([
      ["a", "b"],
      ["a", "c"],
      ["b", "c"],
    ]);
  });

  it("compares the targets with each other and with the others, never the others alone", () => {
    expect(reposCompared([largestUnit, middleUnit], [smallestUnit, unrelatedUnit])).toStrictEqual([
      ["a", "b"],
      ["a", "c"],
      ["a", "d"],
      ["b", "c"],
      ["b", "d"],
    ]);
  });
});
