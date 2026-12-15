import { Array as Arr, Effect, Option, Order, String as Str, pipe } from "effect";

/** @hime5 cross-similar-code.similar-code-units.source-extensions */
const SOURCE_EXTENSIONS: ReadonlySet<string> = new Set([
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".mjs",
  ".mts",
  ".cjs",
  ".cts",
  ".vue",
  ".svelte",
  ".astro",
]);
/** @hime5 cross-similar-code.similar-code-units.warm-functions */
const WARM_FUNCTIONS = 300;
/** @hime5 cross-similar-code.similar-code-units.next */
const NEXT = 1;
/** @hime5 cross-similar-code.similar-code-units.start */
const START = 0;
/** @hime5 cross-similar-code.similar-code-units.separator */
const SEPARATOR = "/";
/** @hime5 cross-similar-code.similar-code-units.empty */
const EMPTY = "";
/** @hime5 cross-similar-code.similar-code-units.extension-dot */
const EXTENSION_DOT = ".";

/** @hime5 cross-similar-code.similar-code-units.unit */
export interface Unit {
  readonly repo: string;
  readonly dir: string;
  readonly shallow: boolean;
  readonly files: readonly string[];
}

/** @hime5 cross-similar-code.similar-code-units.counted */
export interface Counted {
  readonly unit: Unit;
  readonly count: number;
}

/** @hime5 cross-similar-code.similar-code-units.bin */
export interface Bin {
  readonly units: readonly Unit[];
  readonly count: number;
}

const extensionOf = (file: string): string => {
  const name = Option.getOrElse(Arr.last(Str.split(file, SEPARATOR)), () => EMPTY);
  return pipe(
    Str.lastIndexOf(EXTENSION_DOT)(name),
    Option.filter((dot) => dot > START),
    Option.map((dot) => Str.slice(dot)(name)),
    Option.getOrElse(() => EMPTY),
  );
};

export const sourceFiles = (listing: string): readonly string[] =>
  pipe(
    Str.split(listing, "\0"),
    Arr.filter((file) => SOURCE_EXTENSIONS.has(extensionOf(file))),
    Arr.sortBy(Order.String),
  );

const relativeOf = (unit: Unit, file: string): string => {
  if (Str.isEmpty(unit.dir)) {
    return file;
  }
  return Str.slice(unit.dir.length + NEXT)(file);
};

const headOf = (unit: Unit, file: string): Option.Option<string> => {
  const rest = relativeOf(unit, file);
  return pipe(
    Str.indexOf(SEPARATOR)(rest),
    Option.map((slash) => Str.slice(START, slash)(rest)),
  );
};

const childDir = (unit: Unit, head: string): string => {
  if (Str.isEmpty(unit.dir)) {
    return head;
  }
  return `${unit.dir}${SEPARATOR}${head}`;
};

const childOf = (unit: Unit, head: string): Unit => ({
  repo: unit.repo,
  dir: childDir(unit, head),
  shallow: false,
  files: pipe(
    unit.files,
    Arr.filter((file) => Option.contains(headOf(unit, file), head)),
  ),
});

export const split = (unit: Unit): readonly Unit[] => {
  const heads = pipe(
    unit.files,
    Arr.map((file) => headOf(unit, file)),
    Arr.getSomes,
    Arr.dedupe,
  );
  const children = pipe(
    heads,
    Arr.map((head) => childOf(unit, head)),
  );
  const loose = pipe(
    unit.files,
    Arr.filter((file) => Option.isNone(headOf(unit, file))),
  );
  if (Arr.isReadonlyArrayEmpty(loose)) {
    return children;
  }
  return [...children, { ...unit, shallow: true, files: loose }];
};

export const splittable = (unit: Unit): boolean =>
  !unit.shallow &&
  pipe(
    unit.files,
    Arr.some((file) => Option.isSome(headOf(unit, file))),
  );

export const unitName = (unit: Unit): string => {
  const where = pipe([unit.repo, unit.dir], Arr.filter(Str.isNonEmpty), Arr.join(SEPARATOR));
  if (unit.shallow) {
    return `${where} (top files)`;
  }
  return where;
};

export const warmTargets = <Failure, Needs>(
  unit: Unit,
  countOf: (unit: Unit) => Effect.Effect<number, Failure, Needs>,
): Effect.Effect<readonly Unit[], Failure, Needs> =>
  Effect.gen(function* warmTargetsOf() {
    const count = yield* countOf(unit);
    if (count <= WARM_FUNCTIONS || !splittable(unit)) {
      return [unit];
    }
    const parts = yield* Effect.all(
      pipe(
        split(unit),
        Arr.map((child) => warmTargets(child, countOf)),
      ),
      { concurrency: 1 },
    );
    return Arr.flatten(parts);
  });

const byCount = Order.mapInput(Order.flip(Order.Number), (counted: Counted) => counted.count);

const placed =
  (capacity: number) =>
  (bins: readonly Bin[], { unit, count }: Counted): readonly Bin[] =>
    pipe(
      Arr.findFirstIndex(bins, (bin) => bin.count + count <= capacity),
      Option.flatMap((index) =>
        Arr.modify(bins, index, (bin) => ({
          units: [...bin.units, unit],
          count: bin.count + count,
        })),
      ),
      Option.getOrElse(() => [...bins, { units: [unit], count }]),
    );

const packed = (
  sorted: readonly Counted[],
  bins: readonly Bin[],
  capacity: number,
): readonly Bin[] =>
  Option.match(Arr.head(sorted), {
    onNone: () => bins,
    onSome: (next) => packed(Arr.drop(sorted, NEXT), placed(capacity)(bins, next), capacity),
  });

export const binsOf = (counted: readonly Counted[], capacity: number): readonly Bin[] =>
  packed(Arr.sort(counted, byCount), [], capacity);

export const groupsOf = (bins: readonly Bin[]): readonly (readonly Unit[])[] => {
  if (bins.length <= NEXT) {
    return pipe(
      bins,
      Arr.map((bin) => bin.units),
    );
  }
  return pipe(
    bins,
    Arr.flatMap((left, index) =>
      pipe(
        Arr.drop(bins, index + NEXT),
        Arr.map((right) => Arr.appendAll(left.units, right.units)),
      ),
    ),
  );
};
