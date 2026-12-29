import { layer as fileSystem } from "@effect/platform-node/NodeFileSystem";
import { Effect, FileSystem, Redacted } from "effect";
import { describe, expect, test } from "vite-plus/test";

import { ORIGIN, SIGN_IN_SOLUTIONS, coveredPages, plan } from "./fixture/index.ts";

test("puts the sign-in for people in front of the login page and serves versions on their own hosts", () =>
  Effect.gen(function* declared() {
    const { ArtifactHost: worker, ArtifactHostSignIn: signIn } = yield* plan;

    expect(signIn).toStrictEqual({
      domain: "pages.example.com/login",
      destinations: [{ uri: "pages.example.com/login" }],
    });
    expect(worker).toMatchObject({
      domain: "pages.example.com",
      routes: [{ pattern: "*.content.example.net/*" }],
      env: { APP_URL: ORIGIN, OWNER_EMAILS: Redacted.make("owner@example.com,second@example.com") },
    });
  }).pipe(Effect.runPromise));

test("lets the agents of the owners sign in at the MCP server", () =>
  Effect.gen(function* declared() {
    const { ArtifactHostAgentSignIn: signIn } = yield* plan;

    expect(signIn).toStrictEqual({
      domain: "pages.example.com/mcp",
      policies: [{ include: [{ email: "owner@example.com" }, { email: "second@example.com" }] }],
      oauthConfiguration: {
        enabled: true,
        dynamicClientRegistration: { allowedUris: ["https://claude.ai/api/mcp/auth_callback"] },
      },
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

describe("skill task: deploy-artifact-host", () => {
  test("covers the login page and MCP only, so git and people with a link get in", () =>
    Effect.gen(function* covers() {
      const correct = yield* coveredPages(SIGN_IN_SOLUTIONS.correct);
      const mistaken = yield* coveredPages(SIGN_IN_SOLUTIONS.coversTheWholeHost);

      expect(correct).toStrictEqual(["pages.example.com/login", "pages.example.com/mcp"]);
      expect(mistaken).toStrictEqual(["pages.example.com", "pages.example.com/mcp"]);
    }).pipe(Effect.runPromise));
});
