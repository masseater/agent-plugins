import { Array as Arr, Effect, Option, Result, Schema, pipe } from "effect";

import { binsOf, groupsOf } from "./units.ts";
import type { Counted, Unit } from "./units.ts";

/** @hime5 cross-similar-code.similar-code-target.bin-functions */
const BIN_FUNCTIONS = 700;

/** @hime5 cross-similar-code.similar-code-target.target */
export type Target = Option.Option<string>;

const taggedError = Schema.TaggedError;

class TargetMissing extends taggedError<TargetMissing, { readonly brand: unique symbol }>()(
  "TargetMissing",
  { message: Schema.String },
) {}

const filesOf = (units: readonly Unit[], name: string): readonly string[] =>
  pipe(
    units,
    Arr.filter(({ repo }) => repo === name),
    Arr.flatMap(({ files }) => files),
    Arr.map((file) => `${name}/${file}`),
  );

export const targetFiles = (target: Target, units: readonly Unit[]): readonly string[] =>
  Option.match(target, { onNone: () => [], onSome: (name) => filesOf(units, name) });

export const checkTarget = (
  { repos, target }: { readonly repos: string; readonly target: Target },
  units: readonly Unit[],
): Effect.Effect<void, TargetMissing> => {
  if (Option.isNone(target) || Arr.isReadonlyArrayNonEmpty(targetFiles(target, units))) {
    return Effect.void;
  }
  return TargetMissing.make({
    message: `${repos} has no checkout named ${target.value} with source files`,
  });
};

export const groupsFor = (
  target: Target,
  counted: readonly Counted[],
): readonly (readonly Unit[])[] => {
  const [targets, others] = Arr.partition(counted, (one) => {
    if (Option.isNone(target) || target.value === one.unit.repo) {
      return Result.succeed(one);
    }
    return Result.fail(one);
  });
  return groupsOf(binsOf(targets, BIN_FUNCTIONS), binsOf(others, BIN_FUNCTIONS));
};
