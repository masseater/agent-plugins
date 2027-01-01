import { expect, it } from "@effect/vitest";
import { Effect, Option } from "effect";
import { TestClock } from "effect/testing";

import type { Job } from "./approval.ts";
import { writeAll } from "./approvals.ts";
import { npmCall } from "./npm-registry.ts";
import type { Session } from "./npm-registry.ts";

/** @hime5 mstyle.npm-web-auth.approvals-test.tick */
const TICK = Effect.sleep("1 millis").pipe(
  TestClock.withLive,
  Effect.andThen(TestClock.adjust("1 second")),
);

const quickly = <Value, Failure, Needs>(
  effect: Effect.Effect<Value, Failure, Needs>,
): Effect.Effect<Value, Failure, Needs> => Effect.raceFirst(effect, Effect.forever(TICK));

const needsApproval = (id: string): Error =>
  Object.assign(new Error("EOTP"), {
    statusCode: 401,
    body: { authUrl: `https://npm.example/auth/${id}`, doneUrl: `https://npm.example/done/${id}` },
  });

const sessionOf = (answer: (path: string) => unknown): Session => ({
  fetch: Object.assign(
    (path: string) => Promise.resolve({ status: 200, json: () => Promise.resolve(answer(path)) }),
    { json: (path: string) => Promise.resolve(answer(path)) },
  ),
  publish: () => Promise.resolve({}),
  tarball: () => Promise.resolve(new Uint8Array()),
  arborist: {},
  registry: "https://npm.example/",
  dir: "/none",
  npmrc: "/none/npmrc",
});

const needing = (label: string): Job => ({
  label,
  run: (code) =>
    npmCall(() =>
      Option.match(code, {
        onNone: () => Promise.reject(needsApproval(label)),
        onSome: (otp) => Promise.resolve(`${label} with ${otp}`),
      }),
    ),
});

/** @hime5 mstyle.npm-web-auth.approvals-test.free */
const FREE: Job = { label: "free", run: () => Effect.succeed("free") };

it.effect("writeAll: writes each job with the code of its own link, in the given order", () =>
  Effect.gen(function* writesAll() {
    const session = sessionOf((path) => ({ token: `code of ${path}` }));
    const values = yield* quickly(writeAll(session, {}, [needing("a"), FREE, needing("b")]));

    expect(values).toStrictEqual([
      "a with code of https://npm.example/done/a",
      "free",
      "b with code of https://npm.example/done/b",
    ]);
  }),
);

it.effect("writeAll: names the jobs nobody approved", () =>
  Effect.gen(function* namesUnfinished() {
    const session = sessionOf(() => ({}));
    const writing = quickly(writeAll(session, {}, [needing("a")]));
    const failure = yield* Effect.flip(writing);

    expect(failure.reason).toBe("not completed: a");
  }),
);
