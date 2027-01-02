import { AGENTS_FILE } from "@r_masseater/glossary";
import { Array as Arr, Effect, String as Str, pipe } from "effect";

import { choose } from "#hooks/index.ts";
import type { FileEvidence, RepositoryContext } from "#jevgrep/types.ts";

import type { Reader } from "./filesystem.ts";

/** @hime5 cc-jev-pruner.jevgrep-repository-context.passed-count */
const PASSED_COUNT = 1;

/** @hime5 cc-jev-pruner.jevgrep-repository-context.number-base */
const NUMBER_BASE = 1;

const ancestors = (path: string): readonly string[] => {
  const parts = Arr.dropRight(Str.split("/")(path), PASSED_COUNT);
  return Arr.makeBy(parts.length, (index) => Arr.join(Arr.take(parts, index + NUMBER_BASE), "/"));
};

const instructionPath = (directory: string): string =>
  choose(Str.isEmpty(directory), AGENTS_FILE, `${directory}/${AGENTS_FILE}`);

export const repositoryContext = Effect.fn(function* repositoryContext(
  reader: Reader,
  files: readonly FileEvidence[],
) {
  const directories = Arr.dedupe([
    "",
    ...pipe(
      files,
      Arr.flatMap((file) => ancestors(file.path)),
    ),
  ]);
  const admissions = yield* Effect.forEach(
    directories,
    (directory) => {
      const path = instructionPath(directory);
      return reader.admit(path, true).pipe(Effect.map((admission) => ({ path, admission })));
    },
    { concurrency: 1 },
  );
  return {
    instructionFiles: pipe(
      admissions,
      Arr.filter(({ admission }) => admission.kind === "eligible" && !admission.directory),
      Arr.map(({ path }) => path),
    ),
    lookupIncomplete: pipe(
      admissions,
      Arr.some(
        ({ admission }) =>
          admission.kind === "issue" ||
          (admission.kind === "excluded" && admission.reason !== "missing"),
      ),
    ),
  } satisfies RepositoryContext;
});
