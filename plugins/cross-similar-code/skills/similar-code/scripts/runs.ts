import {
  Array as Arr,
  Duration,
  Effect,
  FileSystem,
  Number as Num,
  Option,
  Path,
  Ref,
  Schema,
  pipe,
} from "effect";
import { ChildProcess } from "effect/process";
import type { ChildProcessSpawner } from "effect/process";

import { readCompletion, readPairs } from "./report.ts";
import type { Completion, Pair } from "./report.ts";
import { unitName } from "./units.ts";
import type { Unit } from "./units.ts";

/** @hime5 cross-similar-code.similar-code-runs.ignore */
const IGNORE = [
  "**/*.test.*",
  "**/*.spec.*",
  "**/*.d.ts",
  "**/fixtures/**",
  "**/patches/**",
  "**/generated/**",
  "**/dist/**",
  "**/vendor/**",
];
/** @hime5 cross-similar-code.similar-code-runs.probe-file */
const PROBE_FILE = "no-such-file.ts";
/** @hime5 cross-similar-code.similar-code-runs.embed-attempts */
const EMBED_ATTEMPTS = 8;
/** @hime5 cross-similar-code.similar-code-runs.run-timeout-seconds */
const RUN_TIMEOUT_SECONDS = 1000;
/** @hime5 cross-similar-code.similar-code-runs.run-timeout */
const RUN_TIMEOUT = Duration.seconds(RUN_TIMEOUT_SECONDS);
/** @hime5 cross-similar-code.similar-code-runs.one */
const ONE = 1;
/** @hime5 cross-similar-code.similar-code-runs.first */
const FIRST = 0;

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));
const decodeJson = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Unknown));

/** @hime5 cross-similar-code.similar-code-runs.clones */
export type Clones = ReadonlyMap<string, string>;

/** @hime5 cross-similar-code.similar-code-runs.needs */
type Needs = FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner;

/** @hime5 cross-similar-code.similar-code-runs.ran */
interface Ran {
  readonly report: unknown;
  readonly completion: Completion;
}

/** @hime5 cross-similar-code.similar-code-runs.work */
export interface Work {
  readonly dir: string;
  readonly bin: string;
  readonly counter: Ref.Ref<number>;
  readonly clones: Clones;
}

/** @hime5 cross-similar-code.similar-code-runs.swept */
export interface Swept {
  readonly pairs: readonly Pair[];
  readonly failed: readonly string[];
}

const materialize = Effect.fn("materialize")(function* materialize(
  work: Work,
  units: readonly Unit[],
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  yield* fs.remove(work.dir, { recursive: true }).pipe(Effect.ignore);
  yield* fs.makeDirectory(work.dir, { recursive: true });
  const config = yield* Effect.orDie(encodeJson({ similarCode: { ignore: IGNORE } }));
  yield* fs.writeFileString(path.join(work.dir, ".fallowrc.jsonc"), config);
  const copies = pipe(
    units,
    Arr.flatMap((unit) =>
      pipe(
        unit.files,
        Arr.map((file) => ({
          from: path.join(work.clones.get(unit.repo) ?? "", file),
          to: path.join(work.dir, unit.repo, file),
        })),
      ),
    ),
  );
  yield* Effect.all(
    pipe(
      copies,
      Arr.map(({ from, to }) =>
        fs
          .makeDirectory(path.dirname(to), { recursive: true })
          .pipe(Effect.andThen(fs.copyFile(from, to))),
      ),
    ),
    { concurrency: "unbounded" },
  );
});

const runFallow = Effect.fn("runFallow")(function* runFallow(work: Work, files: readonly string[]) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const index = yield* Ref.getAndUpdate(work.counter, Num.increment);
  const out = path.join(work.dir, `.report-${index}.json`);
  const args = [
    "similar-code",
    "--format",
    "json",
    "--quiet",
    "-o",
    out,
    ...pipe(
      files,
      Arr.flatMap((file) => ["--file", file]),
    ),
  ];
  yield* ChildProcess.make(work.bin, args, {
    cwd: work.dir,
    stdin: "ignore",
    stdout: "ignore",
    stderr: "ignore",
  }).pipe(
    Effect.flatMap((handle) => handle.exitCode),
    Effect.scoped,
    Effect.timeout(RUN_TIMEOUT),
    Effect.ignore,
  );
  const text = yield* fs.readFileString(out).pipe(Effect.option);
  const report = pipe(
    text,
    Option.flatMap((json) => decodeJson(json)),
    Option.getOrNull,
  );
  return { report, completion: readCompletion(report) } satisfies Ran;
});

const runEmbedded = (
  work: Work,
  files: readonly string[],
  attempt: number,
): Effect.Effect<Ran, never, Needs> =>
  runFallow(work, files).pipe(
    Effect.filterOrElse(
      (ran) => ran.completion.embedded || attempt >= EMBED_ATTEMPTS,
      () => runEmbedded(work, files, attempt + ONE),
    ),
  );

/** @internal */
export const compareGroup = Effect.fn("compareGroup")(function* compareGroup(
  work: Work,
  units: readonly Unit[],
) {
  yield* materialize(work, units);
  const { completion, report } = yield* runEmbedded(work, [], ONE);
  const where = pipe(
    units,
    Arr.map((unit) => unitName(unit)),
    Arr.join(" + "),
  );
  return {
    compared: completion.embedded && completion.compared && !completion.capped,
    swept: {
      pairs: readPairs(report),
      failed: pipe(
        completion.reasons,
        Arr.map((reason) => `${where}: ${reason}`),
      ),
    },
  };
});

/** @internal */
export const warm = Effect.fn("warm")(function* warm(work: Work, target: Unit) {
  const seed = Arr.get(target.files, FIRST);
  if (Option.isNone(seed)) {
    return [];
  }
  yield* materialize(work, [target]);
  const { completion } = yield* runEmbedded(work, [`${target.repo}/${seed.value}`], ONE);
  return pipe(
    completion.reasons,
    Arr.filter(() => !completion.embedded),
    Arr.map((reason) => `warm ${unitName(target)}: ${reason}`),
  );
});

/** @hime5 cross-similar-code.similar-code-runs.counter */
export interface Counter {
  readonly work: Work;
  readonly counts: Ref.Ref<ReadonlyMap<string, number>>;
}

const keyOf = (unit: Unit): string => Arr.join([unit.repo, unit.dir, String(unit.shallow)], "\0");

const probe = Effect.fn("probe")(function* probe(counter: Counter, unit: Unit) {
  yield* materialize(counter.work, [unit]);
  const { completion } = yield* runFallow(counter.work, [PROBE_FILE]);
  yield* Ref.update(
    counter.counts,
    (counts) => new Map([...counts, [keyOf(unit), completion.extracted]]),
  );
  return completion.extracted;
});

/** @internal */
export const countOf = Effect.fn("countOf")(function* countOf(counter: Counter, unit: Unit) {
  const counts = yield* Ref.get(counter.counts);
  const known = Option.fromUndefinedOr(counts.get(keyOf(unit)));
  if (Option.isSome(known)) {
    return known.value;
  }
  return yield* probe(counter, unit);
});
