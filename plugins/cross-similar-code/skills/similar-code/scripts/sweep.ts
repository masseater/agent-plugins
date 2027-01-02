import { start } from "@r_masseater/node-repo/command";
import { localDirectory } from "@r_masseater/node-repo/local-state";
import { run } from "@r_masseater/node-repo/process";
import {
  Array as Arr,
  Clock,
  Duration,
  Effect,
  FileSystem,
  Path,
  Ref,
  Runtime,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { Command, Flag } from "effect/cli";

import { ensureRuntime } from "#/hooks/index.ts";

import { strongestFirst } from "./report.ts";
import type { SimilarPair } from "./report.ts";
import { compareGroup, countOf, warm } from "./runs.ts";
import type { Counter, Work } from "./runs.ts";
import { checkTarget, groupsFor } from "./target.ts";
import type { Target } from "./target.ts";
import { sourceFiles, unitName, warmTargets } from "./units.ts";
import type { Unit } from "./units.ts";

/** @hime5 cross-similar-code.similar-code-sweep.default-budget-minutes */
const DEFAULT_BUDGET_MINUTES = 150;
/** @hime5 cross-similar-code.similar-code-sweep.failure-code */
const FAILURE_CODE = 1;
/** @hime5 cross-similar-code.similar-code-sweep.initial-count */
const INITIAL_COUNT = 0;
/** @hime5 cross-similar-code.similar-code-sweep.version */
const VERSION = "0.0.0";
/** @hime5 cross-similar-code.similar-code-sweep.indent */
const INDENT = 2;

const encodePretty = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown, { space: INDENT }));

const taggedError = Schema.TaggedError;

class SweepIncomplete extends taggedError<SweepIncomplete, { readonly brand: unique symbol }>()(
  "SweepIncomplete",
  { out: Schema.String },
) {
  public override readonly [Runtime.errorExitCode] = FAILURE_CODE;
  public override readonly [Runtime.errorReported] = false;
}

/** @hime5 cross-similar-code.similar-code-sweep.clones */
type Clones = ReadonlyMap<string, string>;

/** @hime5 cross-similar-code.similar-code-sweep.state */
interface State {
  readonly roots: readonly (readonly Unit[])[];
  readonly unresolved: readonly (readonly Unit[])[];
  readonly failed: readonly string[];
  readonly skipped: readonly string[];
  readonly pairs: readonly SimilarPair[];
  readonly finished: boolean;
}

const listFiles = Effect.fn(function* listFiles(clone: string) {
  const listing = yield* run("git", ["-C", clone, "ls-files", "-z"]);
  return sourceFiles(listing);
});

const clonesIn = Effect.fn(function* clonesIn(reposDir: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const names = yield* fs.readDirectory(reposDir);
  const visible = pipe(
    names,
    Arr.filter((name) => !Str.startsWith(".")(name)),
  );
  const directories = yield* Effect.filter(
    visible,
    (name) =>
      fs.stat(path.join(reposDir, name)).pipe(Effect.map((info) => info.type === "Directory")),
    { concurrency: "unbounded" },
  );
  return new Map(
    pipe(
      directories,
      Arr.map((name) => [name, path.join(reposDir, name)] as const),
    ),
  );
});

const namesOf = (units: readonly Unit[]): readonly string[] =>
  pipe(
    units,
    Arr.map((unit) => unitName(unit)),
  );

const isComplete = (state: State): boolean =>
  state.finished &&
  Arr.isReadonlyArrayEmpty(state.failed) &&
  Arr.isReadonlyArrayEmpty(state.unresolved) &&
  Arr.isReadonlyArrayEmpty(state.skipped);

/** @hime5 cross-similar-code.similar-code-sweep.run */
interface Run {
  readonly out: string;
  readonly startedAt: number;
  readonly deadline: number;
  readonly state: Ref.Ref<State>;
}

const save = Effect.fn(function* save(sweeping: Run) {
  const fs = yield* FileSystem.FileSystem;
  const state = yield* Ref.get(sweeping.state);
  const now = yield* Clock.currentTimeMillis;
  const result = {
    complete: isComplete(state),
    finished: state.finished,
    elapsedMinutes: Math.round(Duration.toMinutes(Duration.millis(now - sweeping.startedAt))),
    roots: pipe(
      state.roots,
      Arr.map((units) => namesOf(units)),
    ),
    unresolved: pipe(
      state.unresolved,
      Arr.map((units) => namesOf(units)),
    ),
    failedPhases: pipe(state.failed, Arr.dedupe),
    skipped: pipe(state.skipped, Arr.dedupe),
    pairs: strongestFirst(state.pairs),
  };
  const text = yield* Effect.orDie(encodePretty(result));
  yield* fs.writeFileString(sweeping.out, text);
});

const overBudget = (sweeping: Run): Effect.Effect<boolean> =>
  Clock.currentTimeMillis.pipe(Effect.map((now) => now >= sweeping.deadline));

const record = Effect.fn(function* record(sweeping: Run, change: (state: State) => State) {
  yield* Ref.update(sweeping.state, change);
  yield* save(sweeping);
});

const warmAll = Effect.fn(function* warmAll(
  sweeping: Run,
  counter: Counter,
  units: readonly Unit[],
) {
  const targets = yield* Effect.all(
    pipe(
      units,
      Arr.map((unit) => warmTargets(unit, (part) => countOf(counter, part))),
    ),
    { concurrency: 1 },
  );
  yield* Effect.all(
    pipe(
      Arr.flatten(targets),
      Arr.map((target) =>
        Effect.flatMap(overBudget(sweeping), (isOver) => {
          if (isOver) {
            const skipped = `not embedded before the budget ended: ${unitName(target)}`;
            return record(sweeping, (state) => ({
              ...state,
              skipped: [...state.skipped, skipped],
            }));
          }
          return Effect.flatMap(warm(counter.work, target), (failed) =>
            record(sweeping, (state) => ({ ...state, failed: [...state.failed, ...failed] })),
          );
        }),
      ),
    ),
    { concurrency: 1 },
  );
  return Arr.flatten(targets);
});

const leftOver = (compared: boolean, units: readonly Unit[]): readonly (readonly Unit[])[] => {
  if (compared) {
    return [];
  }
  return [units];
};

const sweepAll = Effect.fn(function* sweepAll(
  sweeping: Run,
  work: Work,
  groups: readonly (readonly Unit[])[],
) {
  yield* Effect.all(
    pipe(
      groups,
      Arr.map((units) =>
        Effect.flatMap(overBudget(sweeping), (isOver) => {
          if (isOver) {
            const skipped = `not compared before the budget ended: ${Arr.join(namesOf(units), " + ")}`;
            return record(sweeping, (state) => ({
              ...state,
              skipped: [...state.skipped, skipped],
            }));
          }
          return Effect.flatMap(compareGroup(work, units), ({ compared, swept }) =>
            record(sweeping, (state) => ({
              ...state,
              roots: [...state.roots, units],
              unresolved: Arr.appendAll(state.unresolved, leftOver(compared, units)),
              pairs: [...state.pairs, ...swept.pairs],
              failed: [...state.failed, ...swept.failed],
            })),
          );
        }),
      ),
    ),
    { concurrency: 1 },
  );
});

const countedAll = Effect.fn(function* countedAll(counter: Counter, units: readonly Unit[]) {
  return yield* Effect.all(
    pipe(
      units,
      Arr.map((unit) => Effect.map(countOf(counter, unit), (count) => ({ unit, count }))),
    ),
    { concurrency: 1 },
  );
});

/** @hime5 cross-similar-code.similar-code-sweep.options */
interface Options {
  readonly repos: string;
  readonly out: string;
  readonly budgetMinutes: number;
  readonly target: Target;
}

const startRun = Effect.fn(function* startRun({ out, budgetMinutes }: Options) {
  const path = yield* Path.Path;
  const startedAt = yield* Clock.currentTimeMillis;
  const state = yield* Ref.make<State>({
    roots: [],
    unresolved: [],
    failed: [],
    skipped: [],
    pairs: [],
    finished: false,
  });
  const deadline = startedAt + Duration.toMillis(Duration.minutes(budgetMinutes));
  return { out: path.resolve(out), startedAt, deadline, state } satisfies Run;
});

const workFor = Effect.fn(function* workFor(clones: Clones, target: Target) {
  const dir = yield* localDirectory({ owner: "cross-similar-code", name: "work" });
  const bin = yield* ensureRuntime();
  const counter = yield* Ref.make(INITIAL_COUNT);
  return { dir, bin, counter, clones, target } satisfies Work;
});

const unitsOf = Effect.fn(function* unitsOf(clones: Clones) {
  return yield* Effect.all(
    pipe(
      Arr.fromIterable(clones),
      Arr.map(([repo, clone]) =>
        Effect.map(listFiles(clone), (files): Unit => ({ repo, dir: "", shallow: false, files })),
      ),
    ),
    { concurrency: "unbounded" },
  );
});

const prepare = Effect.fn(function* prepare(options: Options) {
  const path = yield* Path.Path;
  const sweeping = yield* startRun(options);
  const clones = yield* clonesIn(path.resolve(options.repos));
  const units = yield* unitsOf(clones);
  yield* checkTarget(options, units);
  const work = yield* workFor(clones, options.target);
  const counts = yield* Ref.make<ReadonlyMap<string, number>>(new Map());
  return { sweeping, units, work, counter: { work, counts } satisfies Counter };
});

const sweep = Effect.fn(function* sweep(options: Options) {
  const { sweeping, units, work, counter } = yield* prepare(options);
  yield* save(sweeping);
  const targets = yield* warmAll(sweeping, counter, units);
  const counted = yield* countedAll(counter, targets);
  yield* sweepAll(sweeping, work, groupsFor(options.target, counted));
  yield* record(sweeping, (state) => ({ ...state, finished: true }));
  return yield* Ref.get(sweeping.state).pipe(
    Effect.filterOrFail(isComplete, () => SweepIncomplete.make({ out: sweeping.out })),
  );
});

/** @hime5 cross-similar-code.similar-code-sweep.command */
const command = Command.make(
  "sweep",
  {
    repos: Flag.String("repos").pipe(Flag.withDescription("The directory of checkouts")),
    out: Flag.String("out").pipe(Flag.withDescription("The result JSON file")),
    budgetMinutes: Flag.Finite("budget-minutes").pipe(
      Flag.withDescription("Minutes to spend before skipping the rest"),
      Flag.withDefault(DEFAULT_BUDGET_MINUTES),
    ),
    target: Flag.String("target").pipe(
      Flag.withDescription(
        "The checkout to compare with itself and the others (default: all pairs)",
      ),
      Flag.optional,
    ),
  },
  sweep,
);

start({ version: VERSION }, { command });
