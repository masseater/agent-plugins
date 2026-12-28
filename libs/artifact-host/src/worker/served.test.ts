import { layer as fileSystem } from "@effect/platform-node/NodeFileSystem";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { drizzle } from "drizzle-orm/d1";
import { migrate } from "drizzle-orm/d1/migrator";
import { Effect, FileSystem } from "effect";
import type { PlatformError, Scope } from "effect";
import { FetchHttpClient, HttpClient } from "effect/http";
import type { HttpClientError } from "effect/http";
import { Miniflare } from "miniflare";
import { expect, test } from "vite-plus/test";

import { TOKEN, plan } from "#/deploy/fixture/index.ts";
import type { Worker } from "#/deploy/fixture/index.ts";

/** @hime5 artifact-host.worker.served-test.not-found */
const NOT_FOUND = 404;

/** @hime5 artifact-host.worker.served-test.entry */
const ENTRY = "index.js";

const started = (
  worker: typeof Worker.Type,
): Effect.Effect<Miniflare, PlatformError.PlatformError, FileSystem.FileSystem | Scope.Scope> =>
  Effect.gen(function* start() {
    const fs = yield* FileSystem.FileSystem;
    const contents = yield* fs.readFileString(worker.main);
    return yield* Effect.acquireRelease(
      Effect.sync(
        () =>
          new Miniflare({
            workers: [
              {
                config: {
                  name: "pages",
                  compatibilityDate: worker.compatibility.date,
                  compatibilityFlags: [...worker.compatibility.flags],
                  manifest: { mainModule: ENTRY, modules: { [ENTRY]: { type: "esm", contents } } },
                  assets: {
                    directory: worker.assets.directory,
                    runWorkerFirst: [...worker.assets.runWorkerFirst],
                    hasUserWorker: true,
                  },
                  env: {
                    ASSETS: { type: "assets" },
                    DB: { type: "d1", id: "data" },
                    PLOVER_STATE: { type: "d1", id: "state" },
                    BLOBS: { type: "r2", name: "blobs" },
                    ARTIFACTS: { type: "artifacts", namespace: "pages" },
                    APP_URL: { type: "text", value: worker.env.APP_URL },
                    OWNER_TOKEN: { type: "text", value: TOKEN },
                    SIGNING_KEY: { type: "text", value: "test-signing-key" },
                  },
                },
              },
            ],
          }),
      ),
      (miniflare) => Effect.promise(() => miniflare.dispose()),
    );
  });

/** @hime5 artifact-host.worker.served-test.address */
const address = Effect.gen(function* deployed() {
  const { ArtifactHost, ArtifactHostData } = yield* plan;
  const miniflare = yield* started(ArtifactHost);
  const database = yield* Effect.promise(() => miniflare.getD1Database("DB"));
  yield* Effect.promise(() =>
    migrate(drizzle(database), { migrationsFolder: ArtifactHostData.migrations }),
  );
  return yield* Effect.promise(() => miniflare.ready);
});

const agentOf = (url: URL): Effect.Effect<Client> =>
  Effect.gen(function* connect() {
    const client = new Client({ name: "test", version: "1.0.0" });
    const transport = new StreamableHTTPClientTransport(new URL("/mcp", url), {
      requestInit: { headers: { authorization: `Bearer ${TOKEN}` } },
    });
    yield* Effect.promise(() => client.connect(transport));
    return client;
  });

const opened = (
  path: string,
  url: URL,
): Effect.Effect<
  readonly [number, string],
  HttpClientError.HttpClientError,
  HttpClient.HttpClient
> =>
  HttpClient.get(new URL(path, url)).pipe(
    Effect.flatMap((response) =>
      response.text.pipe(Effect.map((body) => [response.status, body] as const)),
    ),
  );

test("starts from the published files and shows a page to people only after it is shared", () =>
  Effect.gen(function* served() {
    const url = yield* address;
    const agent = yield* agentOf(url);
    const draft = { slug: "plan", title: "Plan", content: "<p>Plan</p>" };
    yield* Effect.promise(() => agent.callTool({ name: "artifact_put", arguments: draft }));
    const [hidden] = yield* opened("/a/plan", url);
    const policy = { slug: "plan", visibility: "unlisted" };
    yield* Effect.promise(() => agent.callTool({ name: "artifact_set_policy", arguments: policy }));
    const [, page] = yield* opened("/a/plan", url);

    expect(hidden).toBe(NOT_FOUND);
    expect(page).toContain("<iframe");
  }).pipe(Effect.scoped, Effect.provide([fileSystem, FetchHttpClient.layer]), Effect.runPromise));
