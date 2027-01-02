import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, Layer, Option, pipe } from "effect";
import { Digest } from "effect/crypto";

import type { Skill } from "./docs.ts";
import { temporaryStore } from "./test/index.ts";
import { keyed, missing, pickSemantic, readVectors, writeVectors } from "./vectors.ts";
import type { Keyed, Vectors } from "./vectors.ts";

const skillNamed = (name: string, description: string = name): Skill => ({
  name,
  description,
  keywords: "",
  body: "",
  file: `/s/${name}/SKILL.md`,
  invocable: true,
  owner: Option.none(),
});

/** @hime5 cogload.related-skills.lib.vectors.test.on-axis */
const ON_AXIS = 1;
/** @hime5 cogload.related-skills.lib.vectors.test.off-axis */
const OFF_AXIS = 0;
/** @hime5 cogload.related-skills.lib.vectors.test.units */
const UNITS: readonly (readonly number[])[] = [
  [ON_AXIS, OFF_AXIS, OFF_AXIS],
  [OFF_AXIS, ON_AXIS, OFF_AXIS],
  [OFF_AXIS, OFF_AXIS, ON_AXIS],
];

const unit = (index: number): readonly number[] =>
  Option.getOrElse(Arr.get(UNITS, index), (): readonly number[] => []);

const vectorsOf = (entries: readonly (readonly [Keyed<Skill>, readonly number[]])[]): Vectors =>
  new Map(
    pipe(
      entries,
      Arr.map(([item, vector]) => [item.key, vector] as const),
    ),
  );

const namesOf = (hits: readonly { readonly item: Skill }[]): readonly string[] =>
  pipe(
    hits,
    Arr.map((hit) => hit.item.name),
  );

const keyOf = (one: Skill): Effect.Effect<Keyed<Skill>, never, Digest.Digest> =>
  keyed([one]).pipe(
    Effect.map((all) => Option.getOrElse(Arr.head(all), () => ({ item: one, key: "" }))),
  );

/** @hime5 cogload.related-skills.lib.vectors.test.x-axis */
const X_AXIS = 0;
/** @hime5 cogload.related-skills.lib.vectors.test.y-axis */
const Y_AXIS = 1;
/** @hime5 cogload.related-skills.lib.vectors.test.z-axis */
const Z_AXIS = 2;
/** @hime5 cogload.related-skills.lib.vectors.test.strong */
const STRONG = 0.8;
/** @hime5 cogload.related-skills.lib.vectors.test.faint */
const FAINT = 0.1;
/** @hime5 cogload.related-skills.lib.vectors.test.even */
const EVEN = 0.5;
/** @hime5 cogload.related-skills.lib.vectors.test.near-even */
const NEAR_EVEN = 0.49;
/** @hime5 cogload.related-skills.lib.vectors.test.below-even */
const BELOW_EVEN = 0.48;
/** @hime5 cogload.related-skills.lib.vectors.test.close */
const CLOSE = [STRONG, FAINT, FAINT];
/** @hime5 cogload.related-skills.lib.vectors.test.blurred */
const BLURRED = [EVEN, NEAR_EVEN, BELOW_EVEN];
/** @hime5 cogload.related-skills.lib.vectors.test.precise */
const PRECISE = 0.123456789;
/** @hime5 cogload.related-skills.lib.vectors.test.rounded */
const ROUNDED = 0.12346;
const never = (): boolean => false;

layer(Layer.mergeAll(nodeServices, Digest.layerWebCrypto))("vectors", (test) => {
  test.effect("keys change only when the description changes", () =>
    Effect.gen(function* keys() {
      const first = yield* keyOf(skillNamed("db", "a"));
      const again = yield* keyOf(skillNamed("db", "a"));
      const changed = yield* keyOf(skillNamed("db", "b"));

      expect([first.key === again.key, first.key === changed.key]).toStrictEqual([true, false]);
    }),
  );

  test.effect("round-trips vectors and lists the skills still missing", () =>
    Effect.gen(function* roundTrips() {
      const before = yield* readVectors();
      const db = yield* keyOf(skillNamed("db"));
      const github = yield* keyOf(skillNamed("github"));
      yield* writeVectors(vectorsOf([[db, [PRECISE, ON_AXIS]]]));
      const read = yield* readVectors();
      const left = pipe(
        missing([db, github], read),
        Arr.map((item) => item.item.name),
      );

      expect([before.size, read.get(db.key), left]).toStrictEqual([
        OFF_AXIS,
        [ROUNDED, ON_AXIS],
        ["github"],
      ]);
    }).pipe(Effect.provide([temporaryStore])),
  );
});

layer(Digest.layerWebCrypto)("pickSemantic", (test) => {
  test.effect("picks the close skill only when it stands out and is not skipped", () =>
    Effect.gen(function* picks() {
      const db = yield* keyOf(skillNamed("db"));
      const github = yield* keyOf(skillNamed("github"));
      const music = yield* keyOf(skillNamed("music"));
      const skills = [db, github, music];
      const vectors = vectorsOf([
        [db, unit(X_AXIS)],
        [github, unit(Y_AXIS)],
        [music, unit(Z_AXIS)],
      ]);
      const close = pickSemantic(skills, vectors, { vector: CLOSE, skip: never });
      const blurred = pickSemantic(skills, vectors, { vector: BLURRED, skip: never });
      const skipped = pickSemantic(skills, vectors, {
        vector: CLOSE,
        skip: (item) => item === db.item,
      });

      expect([namesOf(close), blurred, skipped]).toStrictEqual([["db"], [], []]);
    }),
  );
});
