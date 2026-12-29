import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { Array as Arr, Effect, FileSystem, Record as Rec, String as Str, pipe } from "effect";
import type { Scope } from "effect";
import { Miniflare } from "miniflare";

import { TOKEN, plan } from "./planned.ts";
import type { Worker } from "./planned.ts";

/** @hime5 artifact-host.deploy.fixture.served.entry */
const ENTRY = "index.js";

const started = (
  worker: typeof Worker.Type,
): Effect.Effect<Miniflare, never, FileSystem.FileSystem | Scope.Scope> =>
  Effect.gen(function* start() {
    const fs = yield* FileSystem.FileSystem;
    const contents = yield* fs.readFileString(worker.main).pipe(Effect.orDie);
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
                    CONTENT_DOMAIN: { type: "text", value: worker.env.CONTENT_DOMAIN },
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

/** @hime5 artifact-host.deploy.fixture.served.breakpoint */
const BREAKPOINT = "--> statement-breakpoint";

type Database = Pick<D1Database, "batch" | "prepare">;

const migrated = Effect.fn(function* migrated(database: Database, migrations: string) {
  const fs = yield* FileSystem.FileSystem;
  const files = yield* fs.readDirectory(migrations, { recursive: true });
  for (const file of pipe(files, Arr.filter(Str.endsWith(".sql")))) {
    const script = yield* fs.readFileString(`${migrations}/${file}`);
    const statements = pipe(
      script,
      Str.split(BREAKPOINT),
      Arr.map((statement) => database.prepare(statement)),
    );
    yield* Effect.promise(() => database.batch(statements));
  }
}, Effect.orDie);

/** @hime5 artifact-host.deploy.fixture.served.served-host */
const servedHost = Effect.gen(function* deployed() {
  const { ArtifactHost, ArtifactHostData, ArtifactHostViewerState } = yield* plan;
  const miniflare = yield* started(ArtifactHost);
  const databases = { DB: ArtifactHostData, PLOVER_STATE: ArtifactHostViewerState };
  for (const [binding, { migrations }] of Rec.toEntries(databases)) {
    const database = yield* Effect.promise(() => miniflare.getD1Database(binding));
    yield* migrated(database, migrations);
  }
  return miniflare;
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

/** @hime5 artifact-host.deploy.fixture.served.draft */
type Draft = Readonly<{ slug: string; title: string; content: string }>;

/** @stability experimental */
export const published = Effect.fn(function* published(draft: Draft) {
  const miniflare = yield* servedHost;
  const url = yield* Effect.promise(() => miniflare.ready);
  const agent = yield* agentOf(url);
  yield* Effect.promise(() => agent.callTool({ name: "artifact_put", arguments: draft }));
  return { miniflare, url, agent };
});
