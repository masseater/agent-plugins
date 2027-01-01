import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { modulesIn, servedWorker } from "@r_masseater/kelvorin/worker";
import { Effect, Path } from "effect";

import { gitServer } from "#/git-server/index.ts";

import { TOKEN, plan } from "./planned.ts";

/** @hime5 artifact-host.deploy.fixture.served.served-host */
const servedHost = Effect.gen(function* deployed() {
  const { ArtifactHost, ArtifactHostData, ArtifactHostViewerState } = yield* plan;
  const { binding } = yield* gitServer;
  const { main, compatibility, assets, env } = ArtifactHost;
  const path = yield* Path.Path;
  return yield* servedWorker({
    name: "pages",
    modules: yield* modulesIn(path.dirname(main), path.basename(main)),
    compatibility,
    assets,
    databases: {
      DB: ArtifactHostData.migrations,
      PLOVER_STATE: ArtifactHostViewerState.migrations,
    },
    buckets: ["BLOBS"],
    services: { ARTIFACTS: binding },
    vars: {
      APP_URL: env.APP_URL,
      CONTENT_DOMAIN: env.CONTENT_DOMAIN,
      OWNER_TOKEN: TOKEN,
      SIGNING_KEY: "test-signing-key",
    },
  });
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
  const served = yield* servedHost;
  const agent = yield* agentOf(served.url);
  yield* Effect.promise(() => agent.callTool({ name: "artifact_put", arguments: draft }));
  return { served, agent };
});
