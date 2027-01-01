import { D1, R2Bucket, Text } from "@alchemy.run/cloudflare-runtime/core/bindings";
import { Runtime } from "@alchemy.run/cloudflare-runtime/core/Runtime";
import { Array as Arr, Effect, FileSystem, Option, Record as Rec, pipe } from "effect";
import { HttpClient, HttpClientRequest } from "effect/http";

import { Edge, URL_HEADER, edgeOf, serviceOf } from "./edge.ts";
import type { Answer } from "./edge.ts";
import { MIGRATOR, migrationsOf } from "./migrations.ts";
import { assetsOf } from "./served-assets.ts";
import type { ServedAssets } from "./served-assets.ts";

/** @hime5 worker-runtime.served-worker.compatibility */
type Compatibility = Readonly<{ date: string; flags: readonly string[] }>;

/** @hime5 worker-runtime.served-worker.built-worker */
type BuiltWorker = Readonly<{
  name: string;
  main: string;
  compatibility: Compatibility;
  vars: Readonly<Record<string, string>>;
  databases: Readonly<Record<string, string>>;
  buckets?: readonly string[];
  services?: Readonly<Record<string, string>>;
  assets?: ServedAssets;
  answer?: Answer;
}>;

/** @hime5 worker-runtime.served-worker.served-worker */
type ServedWorker = Readonly<{ url: URL; client: HttpClient.HttpClient }>;

/** @hime5 worker-runtime.served-worker.entry */
const ENTRY = "index.js";

const migrated = Effect.fn(function* migrated({ databases, compatibility }: BuiltWorker) {
  const migrations = yield* migrationsOf(databases);
  const runtime = yield* Runtime;
  const url = yield* runtime.start({
    name: "migrator",
    compatibilityDate: compatibility.date,
    compatibilityFlags: [],
    bindings: pipe(
      Rec.keys(databases),
      Arr.map((binding) => D1.local({ binding })),
    ),
    modules: [{ name: ENTRY, type: "ESModule", content: MIGRATOR }],
  });
  const request = yield* HttpClientRequest.post(url).pipe(HttpClientRequest.bodyJson(migrations));
  const client = yield* HttpClient.HttpClient;
  yield* HttpClient.filterStatusOk(client).execute(request);
}, Effect.scoped);

const started = Effect.fn(function* started(worker: BuiltWorker) {
  const { name, main, compatibility, vars, databases, buckets = [], services = {} } = worker;
  const fs = yield* FileSystem.FileSystem;
  const content = yield* fs.readFileString(main);
  const runtime = yield* Runtime;
  const assets = yield* Option.match(Option.fromUndefinedOr(worker.assets), {
    onNone: () => Effect.succeed({ bindings: [], settings: {} }),
    onSome: assetsOf,
  });
  return yield* runtime.start({
    name,
    compatibilityDate: compatibility.date,
    compatibilityFlags: [...compatibility.flags],
    bindings: [
      ...pipe(
        vars,
        Rec.toEntries,
        Arr.map(([binding, value]) => Text.local(binding, value)),
      ),
      ...pipe(
        databases,
        Rec.keys,
        Arr.map((binding) => D1.local({ binding })),
      ),
      ...pipe(
        buckets,
        Arr.map((binding) => R2Bucket.local({ binding })),
      ),
      ...pipe(
        services,
        Rec.keys,
        Arr.map((binding) =>
          Effect.succeed({ name: binding, service: { name: serviceOf(binding) } }),
        ),
      ),
      ...assets.bindings,
    ],
    modules: [{ name: ENTRY, type: "ESModule", content }],
    ...assets.settings,
  });
});

const sentTo =
  (url: URL) =>
  (request: HttpClientRequest.HttpClientRequest): HttpClientRequest.HttpClientRequest =>
    request.pipe(
      HttpClientRequest.toUrl,
      Option.match({
        onNone: () => request,
        onSome: ({ href }) =>
          request.pipe(
            HttpClientRequest.setUrl(url),
            HttpClientRequest.setHeader(URL_HEADER, href),
          ),
      }),
    );

/** @stability experimental */
export const servedWorker = Effect.fn(function* servedWorker(worker: BuiltWorker) {
  yield* migrated(worker);
  const url = yield* started(worker).pipe(Effect.provideService(Edge, edgeOf(worker)));
  const client = yield* HttpClient.HttpClient;
  return { url, client: pipe(client, HttpClient.mapRequest(sentTo(url))) } satisfies ServedWorker;
});
