import { layer as fileSystem } from "@effect/platform-node/NodeFileSystem";
import { Effect, FileSystem } from "effect";
import { expect, test } from "vite-plus/test";

import { ORIGIN, plan } from "./fixture/index.ts";

test("puts the sign-in in front of the login page only and serves versions on their own hosts", () =>
  Effect.gen(function* declared() {
    const { ArtifactHost: worker, ArtifactHostSignIn: signIn } = yield* plan;

    expect(signIn).toStrictEqual({
      domain: "pages.example.com/login",
      destinations: [{ uri: "pages.example.com/login" }],
    });
    expect(worker).toMatchObject({
      domain: "pages.example.com",
      routes: [{ pattern: "*.content.example.net/*" }],
      env: { APP_URL: ORIGIN, OWNER_EMAILS: "owner@example.com,second@example.com" },
    });
  }).pipe(Effect.runPromise));

test("carries the files that the stack names", () =>
  Effect.gen(function* named() {
    const { ArtifactHost, ArtifactHostViewerState } = yield* plan;
    const fs = yield* FileSystem.FileSystem;
    const migrations = yield* fs.readDirectory(ArtifactHostViewerState.migrations);
    const assets = yield* fs.readDirectory(ArtifactHost.assets.directory);

    expect(migrations).toContain("0001_state");
    expect(assets).toContain("bridge.js");
  }).pipe(Effect.provide(fileSystem), Effect.runPromise));
