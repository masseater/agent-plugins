import { expect, test } from "claude-code/testing";

import {
  Array as Arr,
  Effect,
  MutableRef,
  Option,
  Record as Rec,
  String as Str,
  pipe,
} from "../vendor/effect.js";
import {
  STDOUT,
  archiveWrites,
  hooked,
  lastDecision,
  persisted,
  resultOf,
  runPlain,
  stdoutOf,
} from "./bash.test.kit.js";
import type { Run, Setup } from "./bash.test.kit.js";

/** @hime5 cc-jev-pruner.hooks-bash-archives-test.empty-size */
const EMPTY_SIZE = 0;

/** @hime5 cc-jev-pruner.hooks-bash-archives-test.absent-amount */
const ABSENT_AMOUNT = 0;

/** @hime5 cc-jev-pruner.hooks-bash-archives-test.initial-count */
const INITIAL_COUNT = 0;
/** @hime5 cc-jev-pruner.hooks-bash-archives-test.unit-amount */
const UNIT_AMOUNT = 1;

/** @hime5 cc-jev-pruner.hooks-bash-archives-test.final-offset */
const FINAL_OFFSET = 1;

/** @hime5 cc-jev-pruner.hooks-bash-archives-test.sole-count */
const SOLE_COUNT = 1;
/** @hime5 cc-jev-pruner.hooks-bash-archives-test.budget */
const BUDGET = 8000;
/** @hime5 cc-jev-pruner.hooks-bash-archives-test.nesting */
const NESTING = 20;
/** @hime5 cc-jev-pruner.hooks-bash-archives-test.stderr */
const STDERR = "stderr stays intact";
/** @hime5 cc-jev-pruner.hooks-bash-archives-test.archive */
const ARCHIVE = ".claude/fast-jev-output/bash-bash-test.txt";
/** @hime5 cc-jev-pruner.hooks-bash-archives-test.host-path */
const HOST_PATH = "/project/.claude/tool-results/large-output.txt";
/** @hime5 cc-jev-pruner.hooks-bash-archives-test.ending */
const ENDING = `compiled module 199 successfully

[fast-jev-output full output: ${ARCHIVE} (Read or grep it if needed)]`;

const fullRead = (text: string) => (): Promise<string> => Promise.resolve(text);

test("a large recovery read of an archive is not trimmed again", () =>
  runPlain(
    Effect.gen(function* recovery() {
      const first = yield* hooked({ options: { diagnostics: true } });
      const archives = new Set(Option.toArray(first.trimmed.archived));
      const again = yield* hooked({
        options: { diagnostics: true },
        archives,
        command: `sed -n "1,2000p" ${ARCHIVE}`,
      });
      const later = yield* hooked({ options: { diagnostics: true }, archives });

      expect([
        Str.includes("fast-jev-output trimmed")(stdoutOf(first)),
        again.trimmed.answer === again.original,
        again.bodies.length,
        lastDecision(again).decision,
        later.bodies.length > EMPTY_SIZE,
      ]).toEqual([true, true, ABSENT_AMOUNT, "archive_recovery", true]);
    }),
  ));

test("the archive footer counts toward the saved-output budget", () =>
  runPlain(
    Effect.gen(function* footer() {
      const path = `/project/${Str.repeat(NESTING)("nested-dir/")}output.txt`;
      const run = yield* hooked({
        options: { persistedMaxChars: BUDGET },
        result: persisted(path, "short host preview"),
        read: fullRead(STDOUT),
      });

      expect([
        run.trimmed.answer === run.original,
        Str.length(stdoutOf(run)) <= BUDGET,
        Str.includes(`full output: ${path}`)(stdoutOf(run)),
        Rec.has(resultOf(run), "persistedOutputPath"),
      ]).toEqual([false, true, true, false]);
    }),
  ));

test("saved output is left alone when persisted-output pruning is off", () =>
  runPlain(
    Effect.gen(function* off() {
      const run = yield* hooked({
        options: { persistedOutputs: false },
        result: persisted("/project/output.txt", STDOUT),
      });

      expect([run.trimmed.answer === run.original, run.reads.length, run.bodies.length]).toEqual([
        true,
        ABSENT_AMOUNT,
        ABSENT_AMOUNT,
      ]);
    }),
  ));

test("complete host-saved output is scored and its archive reused", () =>
  runPlain(
    Effect.gen(function* hostSaved() {
      const complete = `${STDOUT}\n${STDERR}`;
      const run = yield* hooked({
        result: {
          persistedOutputPath: HOST_PATH,
          persistedOutputSize: Str.length(complete),
          stdout: "short host preview",
          stderr: "",
        },
        read: fullRead(complete),
      });

      expect([
        run.reads,
        archiveWrites(run).length,
        run.bodies.length > EMPTY_SIZE,
        Str.includes(STDERR)(stdoutOf(run)),
        Str.includes(`[fast-jev-output full output: ${HOST_PATH} (Read or grep it if needed)]`)(
          stdoutOf(run),
        ),
        Rec.has(resultOf(run), "persistedOutputPath"),
        Rec.has(resultOf(run), "persistedOutputSize"),
      ]).toEqual([[HOST_PATH], ABSENT_AMOUNT, true, true, true, false, false]);
    }),
  ));

const hostKept = (setup: Setup, scored: boolean): Effect.Effect<readonly unknown[]> =>
  Effect.map(
    hooked({ ...setup, result: persisted("/project/tool-results/original.txt", STDOUT) }),
    (run: Run) => [
      run.trimmed.answer === run.original,
      archiveWrites(run).length,
      scored || (run.messageReads === EMPTY_SIZE && run.bodies.length === EMPTY_SIZE),
    ],
  );

test("the host archive stays when the output is small, unreadable or scoring fails", () =>
  runPlain(
    Effect.gen(function* hostArchive() {
      const results = yield* Effect.all(
        [
          hostKept({ read: fullRead("small output") }, false),
          hostKept({ read: () => Promise.reject(new Error("file unavailable")) }, false),
          hostKept(
            {
              read: fullRead(STDOUT),
              respond: () => Promise.reject(new Error("network unavailable")),
            },
            true,
          ),
        ],
        { concurrency: 1 },
      );
      const expected = [true, ABSENT_AMOUNT, true];

      expect(results).toEqual([expected, expected, expected]);
    }),
  ));

test("complete output is saved before scoring and its reference follows the last kept line", () =>
  runPlain(
    Effect.gen(function* saved() {
      const run = yield* hooked({ options: { chunkLines: UNIT_AMOUNT } });
      const archiveAt = Arr.findFirstIndex(run.events, (event) => event === `write ${ARCHIVE}`);
      const fetchAt = Arr.findFirstIndex(run.events, (event) => event === "fetch");

      expect([
        pipe(
          run.writes,
          Arr.filter(([path]) => path === ARCHIVE),
        ),
        Option.getOrElse(archiveAt, () => -FINAL_OFFSET) <
          Option.getOrElse(fetchAt, () => ABSENT_AMOUNT),
        run.bodies.length > SOLE_COUNT,
        Str.endsWith(ENDING)(stdoutOf(run)),
        resultOf(run).stderr,
      ]).toEqual([[[ARCHIVE, `${STDOUT}\n${STDERR}`]], true, true, true, STDERR]);
    }),
  ));

test("output stays whole without scoring when the archive cannot be written", () =>
  runPlain(
    Effect.gen(function* diskFull() {
      const writes = MutableRef.make(INITIAL_COUNT);
      const run = yield* hooked({
        write: () => {
          const count = MutableRef.incrementAndGet(writes);
          if (count === SOLE_COUNT) {
            return Promise.resolve();
          }
          return Promise.reject(new Error("disk full"));
        },
      });

      expect([run.trimmed.answer === run.original, run.bodies.length]).toEqual([
        true,
        ABSENT_AMOUNT,
      ]);
    }),
  ));

test("credential-like output passes through without being sent or saved", () =>
  runPlain(
    Effect.gen(function* secret() {
      const run = yield* hooked({ result: { stdout: `${STDOUT}\npassword=synthetic-test-value` } });

      expect([
        archiveWrites(run).length,
        run.bodies.length,
        run.trimmed.answer === run.original,
      ]).toEqual([ABSENT_AMOUNT, ABSENT_AMOUNT, true]);
    }),
  ));
