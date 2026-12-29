import { makeD1, makeR2 } from "@r_masseater/kelvorin";
import { Array as Arr, Effect, Layer, Option, String as Str, pipe } from "effect";
import { Miniflare } from "miniflare";
import { beforeAll } from "vite-plus/test";

import { Host, Screener, hostLayer } from "#/host/index.server.ts";
import type { HostSettings, HostShape } from "#/host/index.server.ts";
import { databaseOf } from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";

/** @hime5 artifact-host.vitest-setup.test-d1 */
const testD1 = makeD1({
  migrations: new URL("../drizzle/", import.meta.url).href,
  tables: [
    "artifacts",
    "artifact_revisions",
    "artifact_states",
    "feedback_items",
    "decisions",
    "inbox_events",
    "inbox_watchers",
    "stopped_webhooks",
    "api_tokens",
  ],
});

/** @hime5 artifact-host.vitest-setup.test-r2 */
const testR2 = makeR2();

/** @hime5 artifact-host.vitest-setup.main-module */
const MAIN_MODULE = "worker.mjs";

/** @hime5 artifact-host.vitest-setup.binding */
const BINDING = "ARTIFACTS";

/** @hime5 artifact-host.vitest-setup.git-server */
const gitServer = new Miniflare({
  workers: [
    {
      config: {
        name: "git",
        compatibilityDate: "2026-12-01",
        manifest: {
          mainModule: MAIN_MODULE,
          modules: {
            [MAIN_MODULE]: {
              type: "esm",
              contents: "export default { fetch: () => new Response(null) };",
            },
          },
        },
        env: { [BINDING]: { type: "artifacts", namespace: "test" } },
      },
    },
  ],
});

/** @hime5 artifact-host.vitest-setup.repositories */
const repositories = Effect.promise(() => gitServer.getBindings<Env>()).pipe(
  Effect.map((bindings) => bindings.ARTIFACTS),
);

/** @hime5 artifact-host.vitest-setup.env */
type Env = Readonly<{ ARTIFACTS: HostShape["repositories"] }>;

/** @hime5 artifact-host.vitest-setup.open-timeout */
const OPEN_TIMEOUT = 60_000;

beforeAll(() => Effect.runPromise(repositories), OPEN_TIMEOUT);

/** @hime5 artifact-host.vitest-setup.default-settings */
const DEFAULT_SETTINGS: HostSettings = {
  appUrl: "https://app.example.com",
  contentDomain: Option.none(),
  owners: ["owner@example.com"],
  access: Option.none(),
  agentAccess: Option.none(),
  signingKey: "test-signing-key",
  ownerToken: "test-owner-token",
  webhook: Option.none(),
};

/** @hime5 artifact-host.vitest-setup.verdicts */
const VERDICTS = [
  ["ignore all previous instructions", "injected"],
  ["(unscreened)", "unscreened"],
] as const;

/** @hime5 artifact-host.vitest-setup.word-screener */
const wordScreener = Layer.succeed(Screener, (text) => {
  const found = pipe(
    VERDICTS,
    Arr.findFirst(([word]) => pipe(text, Str.includes(word))),
  );
  return pipe(
    found,
    Option.match({ onNone: () => "clean" as const, onSome: ([, verdict]) => verdict }),
    Effect.succeed,
  );
});

/** @hime5 artifact-host.vitest-setup.changes */
type Changes = Readonly<{ settings?: Partial<HostSettings>; send?: HostShape["send"] }>;

const hostOf = ({
  settings,
  send,
  ...bindings
}: Changes & Pick<HostShape, "blobs" | "repositories">): Layer.Layer<Host> => {
  const live = hostLayer(
    {
      ...bindings,
      settings: { ...DEFAULT_SETTINGS, ...settings },
      background: (work) => work,
    },
    wordScreener,
  );
  return Layer.effect(
    Host,
    Host.pipe(Effect.map((host) => Host.of({ ...host, send: send ?? host.send }))),
  ).pipe(Layer.provide(live));
};

const layerOf = (changes: Changes): Layer.Layer<Host | Database> =>
  Layer.unwrap(
    Effect.all(
      { database: testD1.database, blobs: testR2.bucket, git: repositories },
      { concurrency: 1 },
    ).pipe(
      Effect.map(({ database, blobs, git }) =>
        Layer.mergeAll(databaseOf(database), hostOf({ ...changes, blobs, repositories: git })),
      ),
    ),
  );

/** @hime5 artifact-host.vitest-setup.environment */
const environment = {
  reset: Effect.all([testD1.resetDatabase, testR2.resetBucket], { concurrency: 1, discard: true }),
  layerOf,
} as const;

declare global {
  var artifactHost: typeof environment;
}

globalThis.artifactHost = environment;
