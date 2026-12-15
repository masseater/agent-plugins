import { expect, test } from "claude-code/testing";

import { jsonParsed } from "./backend.js";
import { withEngine } from "./output.test.kit.js";
import {
  REQUEST_LOG,
  REQUEST_LOG_IGNORE,
  appendedLog,
  counted,
  makeTally,
  writeRequestLog,
} from "./request-log.js";
import { Array as Arr, Effect, MutableRef, Option, String as Str, pipe } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-request-log-test.none */
const NONE = 0;
/** @hime5 cc-jev-pruner.hooks-request-log-test.one */
const ONE = 1;
/** @hime5 cc-jev-pruner.hooks-request-log-test.two */
const TWO = 2;
/** @hime5 cc-jev-pruner.hooks-request-log-test.old-lines */
const OLD_LINES = 524_288;
/** @hime5 cc-jev-pruner.hooks-request-log-test.max-chars */
const MAX_CHARS = 1_048_580;

/** @hime5 cc-jev-pruner.hooks-request-log-test.written */
interface Written {
  readonly path: string;
  readonly text: string;
}

const lineOf = (written: readonly Written[]): unknown =>
  pipe(
    Arr.findFirst(written, (found) => found.path === REQUEST_LOG),
    Option.flatMap((found) => jsonParsed(Str.trim(found.text))),
    Option.getOrNull,
  );

test("the request log records the hook, the model, the count and a token estimate", () => {
  const writes = MutableRef.make<readonly Written[]>([]);
  const record = (path: string, text: string): void => {
    MutableRef.update(writes, (before) => [...before, { path, text }]);
  };
  const engine = withEngine({
    write: (path, text) => {
      record(path, text);
      return Promise.resolve();
    },
    writeIf: (path, text) => {
      record(path, text);
      return Promise.resolve({ isSet: true, version: ONE });
    },
  });
  return Effect.gen(function* logged() {
    const tally = yield* makeTally;
    yield* counted(tally, '{"state":"a b c","questions":{}}');
    yield* counted(tally, "x");
    yield* writeRequestLog("bash-output", "respan/span-01-lite", tally);
    const written = MutableRef.get(writes);

    expect(lineOf(written)).toMatchObject({
      hook: "bash-output",
      model: "respan/span-01-lite",
      requests: TWO,
      at: "1970-01-01T00:00:00.000Z",
    });

    const ignored = pipe(
      written,
      Arr.some((found) => found.path === REQUEST_LOG_IGNORE && found.text === "*\n"),
    );

    expect(ignored).toBe(true);
  }).pipe(engine, Effect.runPromise);
});

test("nothing is written when no request was sent", () => {
  const writes = MutableRef.make(NONE);
  const engine = withEngine({
    write: () => {
      MutableRef.increment(writes);
      return Promise.resolve();
    },
    writeIf: () => {
      MutableRef.increment(writes);
      return Promise.resolve({ isSet: true, version: ONE });
    },
  });
  return Effect.gen(function* silent() {
    const tally = yield* makeTally;
    yield* writeRequestLog("bash-output", "m", tally);
    const count = MutableRef.get(writes);

    expect(count).toBe(NONE);
  }).pipe(engine, Effect.runPromise);
});

test("a line is not lost when another hook writes the log between the read and the write", () => {
  const log = MutableRef.make({ version: NONE, text: "" });
  const raced = MutableRef.make(false);
  const engine = withEngine({
    exists: () => Promise.resolve(MutableRef.get(log).version !== NONE),
    stat: () =>
      Promise.resolve({
        kind: "file",
        size: NONE,
        mtimeMs: NONE,
        isLink: false,
        version: MutableRef.get(log).version,
      }),
    read: () => Promise.resolve(MutableRef.get(log).text),
    writeIf: (_path, text, version) => {
      if (!MutableRef.get(raced)) {
        MutableRef.set(raced, true);
        MutableRef.set(log, { version: ONE, text: "other\n" });
      }
      const current = MutableRef.get(log);
      if (current.version !== version) {
        return Promise.resolve({ isSet: false, version: current.version });
      }
      MutableRef.set(log, { version: current.version + ONE, text });
      return Promise.resolve({ isSet: true, version: current.version + ONE });
    },
  });
  return Effect.gen(function* racedWrite() {
    const tally = yield* makeTally;
    yield* counted(tally, "x");
    yield* writeRequestLog("bash-output", "m", tally);
    const { text } = MutableRef.get(log);

    expect([Str.startsWith("other\n")(text), Str.includes("bash-output")(text)]).toEqual([
      true,
      true,
    ]);
  }).pipe(engine, Effect.runPromise);
});

test("only the newest part of a long log is kept", () => {
  const log = appendedLog(Str.repeat(OLD_LINES)("old\n"), "new\n");

  expect([Str.length(log) <= MAX_CHARS, Str.endsWith("old\nnew\n")(log)]).toEqual([true, true]);
});
