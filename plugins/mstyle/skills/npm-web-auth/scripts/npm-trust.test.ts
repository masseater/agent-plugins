import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, FileSystem, pipe } from "effect";
import { TestClock } from "effect/testing";

import type { Options, Session } from "./npm-registry.ts";
import { deprecate, trust } from "./npm-trust.ts";

/** @hime5 mstyle.npm-web-auth.npm-trust-test.tick */
const TICK = Effect.sleep("1 millis").pipe(
  TestClock.withLive,
  Effect.andThen(TestClock.adjust("1 second")),
);

const quickly = <Value, Failure, Needs>(
  effect: Effect.Effect<Value, Failure, Needs>,
): Effect.Effect<Value, Failure, Needs> => Effect.raceFirst(effect, Effect.forever(TICK));

/** @hime5 mstyle.npm-web-auth.npm-trust-test.sent */
interface Sent {
  readonly path: string;
  readonly method: unknown;
  readonly body: unknown;
}

const sessionOf = (
  dir: string,
  answer: unknown,
): { readonly session: Session; readonly sent: readonly Sent[] } => {
  const sent: Sent[] = [];
  const answered = (path: string, options: Options): Promise<unknown> => {
    sent.push({ path, method: options["method"], body: options["body"] });
    return Promise.resolve(answer);
  };
  const session: Session = {
    fetch: Object.assign(
      (path: string, options: Options) => {
        const body = answered(path, options);
        return Promise.resolve({ status: 200, json: () => body });
      },
      { json: answered },
    ),
    publish: () => Promise.resolve({}),
    tarball: () => Promise.resolve(new Uint8Array()),
    arborist: {},
    registry: "https://npm.example/",
    dir,
    npmrc: `${dir}/npmrc`,
  };
  return { session, sent };
};

/** @hime5 mstyle.npm-web-auth.npm-trust-test.publisher */
const PUBLISHER = { repository: "o/r", workflow: "release.yml", environment: "npm" };

const loggedIn = Effect.fn(function* loggedIn(answer: unknown) {
  const fs = yield* FileSystem.FileSystem;
  const dir = yield* fs.makeTempDirectoryScoped();
  const fake = sessionOf(dir, answer);
  yield* fs.writeFileString(fake.session.npmrc, "//registry.npmjs.org/:_authToken=secret\n");
  return fake;
});

layer(nodeServices)("trust", (test) => {
  test.effect("replaces the publishers a package already trusts", () =>
    Effect.gen(function* replaces() {
      const { session, sent } = yield* loggedIn({ configs: [{ id: "old" }] });
      yield* quickly(trust(session, PUBLISHER, "@o/a"));
      const requests = pipe(
        sent,
        Arr.map(({ method, path }) => [method, path]),
      );

      expect(requests).toStrictEqual([
        ["GET", "/-/package/@o%2fa/trust"],
        ["DELETE", "/-/package/@o%2fa/trust/old"],
        ["POST", "/-/package/@o%2fa/trust"],
      ]);
    }),
  );
});

layer(nodeServices)("deprecate", (test) => {
  test.effect("marks only the chosen versions", () =>
    Effect.gen(function* marks() {
      const { session, sent } = yield* loggedIn({
        name: "a",
        versions: { "1.0.0": {}, "2.0.0": {} },
      });
      yield* quickly(deprecate(session, "use b", ["a@1.0.0"]));

      expect(Arr.last(sent)).toMatchObject({
        value: {
          method: "PUT",
          path: "/a",
          body: { name: "a", versions: { "1.0.0": { deprecated: "use b" }, "2.0.0": {} } },
        },
      });
    }),
  );
});
