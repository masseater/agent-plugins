import { expect, it } from "@effect/vitest";
import { Effect, Option, Ref } from "effect";
import { TestClock } from "effect/testing";

import { RETRIES, approved, attempt, poll } from "./approval.ts";
import { npmCall } from "./npm-registry.ts";
import type { Session } from "./npm-registry.ts";

/** @hime5 mstyle.npm-web-auth.approval-test.tick */
const TICK = Effect.sleep("1 millis").pipe(
  TestClock.withLive,
  Effect.andThen(TestClock.adjust("1 second")),
);

const quickly = <Value, Failure, Needs>(
  effect: Effect.Effect<Value, Failure, Needs>,
): Effect.Effect<Value, Failure, Needs> => Effect.raceFirst(effect, Effect.forever(TICK));

const sessionOf = (answer: unknown): Session => ({
  fetch: Object.assign(
    () => Promise.resolve({ status: 200, json: () => Promise.resolve(answer) }),
    { json: () => Promise.resolve(answer) },
  ),
  publish: () => Promise.resolve({}),
  tarball: () => Promise.resolve(new Uint8Array()),
  arborist: {},
  registry: "https://npm.example/",
  dir: "/none",
  npmrc: "/none/npmrc",
});

/** @hime5 mstyle.npm-web-auth.approval-test.approval */
const APPROVAL = { url: "https://npm.example/auth/a", doneUrl: "https://npm.example/done/a" };
/** @hime5 mstyle.npm-web-auth.approval-test.step */
const STEP = 1;

it.effect("attempt: waits and tries again while npm limits the rate", () =>
  Effect.gen(function* triesAgain() {
    const calls = yield* Ref.make<number>(STEP);
    const run = Effect.fn(function* run() {
      const call = yield* Ref.getAndUpdate(calls, (count) => count + STEP);
      return yield* npmCall(() => {
        if (call > RETRIES) {
          return Promise.resolve("written");
        }
        return Promise.reject(Object.assign(new Error("slow down"), { statusCode: 429 }));
      });
    });
    const value = yield* quickly(attempt({ label: "a", run }, Option.none(), RETRIES));

    expect(value).toBe("written");
  }),
);

it.effect("poll: gives a token only once the link was approved", () =>
  Effect.gen(function* givesToken() {
    const waiting = yield* poll(sessionOf({}), {}, APPROVAL.doneUrl);
    const done = yield* poll(sessionOf({ token: "code" }), {}, APPROVAL.doneUrl);

    expect([waiting.token, done.token]).toStrictEqual([Option.none(), Option.some("code")]);
  }),
);

it.effect("approved: gives up when nobody approves the link in time", () =>
  Effect.gen(function* givesUp() {
    const failure = yield* quickly(approved(sessionOf({}), {}, APPROVAL)).pipe(Effect.flip);

    expect(failure.reason).toContain("was not approved within 300 seconds");
  }),
);
