import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { describe, expect, it, layer } from "@effect/vitest";
import { Effect, FileSystem, Option } from "effect";

import { escaped, npmCall, optionsFor, otpOf } from "./npm-registry.ts";
import type { Session } from "./npm-registry.ts";

const needsApproval = (id: string): Error =>
  Object.assign(new Error("EOTP"), {
    statusCode: 401,
    body: { authUrl: `https://npm.example/auth/${id}`, doneUrl: `https://npm.example/done/${id}` },
  });

const sessionOf = (dir: string): Session => ({
  fetch: Object.assign(() => Promise.resolve({ status: 200, json: () => Promise.resolve({}) }), {
    json: () => Promise.resolve({}),
  }),
  publish: () => Promise.resolve({}),
  tarball: () => Promise.resolve(new Uint8Array()),
  arborist: {},
  registry: "https://npm.example/",
  dir,
  npmrc: `${dir}/npmrc`,
});

describe("the parts of a request", () => {
  it("escapes the scope of a name and adds a code only when there is one", () => {
    expect(escaped("@r_masseater/a")).toBe("@r_masseater%2fa");
    expect(otpOf(Option.some("1"))).toStrictEqual({ otp: "1" });
    expect(otpOf(Option.none())).toStrictEqual({});
  });
});

layer(nodeServices)("npmCall", (test) => {
  test.effect("keeps the approval links of a refused write", () =>
    Effect.gen(function* keepsLinks() {
      const failure = yield* npmCall(() => Promise.reject(needsApproval("a"))).pipe(Effect.flip);

      expect(failure).toMatchObject({
        status: 401,
        authUrl: "https://npm.example/auth/a",
        doneUrl: "https://npm.example/done/a",
      });
    }),
  );
});

layer(nodeServices)("optionsFor", (test) => {
  test.effect("reads the session token and asks for a login without one", () =>
    Effect.gen(function* readsToken() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped();
      const session = sessionOf(dir);
      const missing = yield* optionsFor(session, "publish").pipe(Effect.flip);
      yield* fs.writeFileString(session.npmrc, "//registry.npmjs.org/:_authToken=secret\n");
      const options = yield* optionsFor(session, "publish");

      expect(missing).toMatchObject({
        reason: `no session token at ${session.npmrc}; run login first`,
      });
      expect(options).toMatchObject({ forceAuth: { token: "secret" }, npmCommand: "publish" });
    }),
  );
});
