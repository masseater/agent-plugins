import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, FileSystem } from "effect";
import { TestClock } from "effect/testing";

import { claim, login } from "./npm-claim.ts";
import type { Session } from "./npm-registry.ts";

/** @hime5 mstyle.npm-web-auth.npm-claim-test.login */
const LOGIN = { loginUrl: "https://npm.example/login", doneUrl: "https://npm.example/done" };

/** @hime5 mstyle.npm-web-auth.npm-claim-test.tick */
const TICK = Effect.sleep("1 millis").pipe(
  TestClock.withLive,
  Effect.andThen(TestClock.adjust("1 second")),
);

const quickly = <Value, Failure, Needs>(
  effect: Effect.Effect<Value, Failure, Needs>,
): Effect.Effect<Value, Failure, Needs> => Effect.raceFirst(effect, Effect.forever(TICK));

const sessionOf = (
  dir: string,
): { readonly session: Session; readonly published: readonly unknown[] } => {
  const published: unknown[] = [];
  const answer = { ...LOGIN, token: "secret" };
  const session: Session = {
    fetch: Object.assign(
      () => Promise.resolve({ status: 200, json: () => Promise.resolve(answer) }),
      { json: () => Promise.resolve(answer) },
    ),
    publish: (manifest) => {
      published.push(manifest);
      return Promise.resolve({});
    },
    tarball: () => Promise.resolve(new Uint8Array()),
    arborist: {},
    registry: "https://npm.example/",
    dir,
    npmrc: `${dir}/npmrc`,
  };
  return { session, published };
};

layer(nodeServices)("npm-claim.ts", (test) => {
  test.effect("logs in through the link and claims a name with an empty first version", () =>
    Effect.gen(function* claims() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped();
      yield* fs.writeFileString(
        `${dir}/package.json`,
        '{"name":"@o/a","version":"3.0.0","license":"MIT","scripts":{}}',
      );
      const { session, published } = sessionOf(dir);
      yield* quickly(login(session));
      yield* quickly(claim(session, [dir]));
      const npmrc = yield* fs.readFileString(session.npmrc);

      expect(npmrc).toBe("//registry.npmjs.org/:_authToken=secret\n");
      expect(published).toStrictEqual([
        {
          name: "@o/a",
          version: "0.0.0",
          description: "Reserves the name until the first release from CI.",
          license: "MIT",
        },
      ]);
    }),
  );
});
