import type { Artifacts } from "@cloudflare/workers-types";
import { layerTest } from "@effect/platform-node/NodeHttpServer";
import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Layer,
  MutableHashMap,
  Predicate,
  Record as Rec,
  Schema,
  pipe,
} from "effect";
import { HttpServer, HttpServerRequest, HttpServerResponse } from "effect/http";
import type { ChildProcessSpawner } from "effect/process";

import { CALLS_PATH, bindingTo } from "./binding.ts";
import { Call, METHODS } from "./call.ts";
import { answerTo } from "./repository.ts";
import type { Hosted } from "./repository.ts";
import { answeredByGit } from "./smart-http.ts";

/** @hime5 worker-runtime.git-server.server.repositories */
const Repositories = Schema.declare(
  (input: unknown): input is Artifacts =>
    Predicate.hasProperty(input, "create") && Predicate.hasProperty(input, "get"),
);

const answeredCall = Effect.fn(function* answeredCall(hosted: Hosted) {
  const call = yield* HttpServerRequest.schemaBodyJson(Call);
  const result = yield* answerTo(hosted, call);
  if (result instanceof Blob) {
    const bytes = yield* Effect.promise(() => result.arrayBuffer());
    return HttpServerResponse.uint8Array(new Uint8Array(bytes));
  }
  return yield* HttpServerResponse.json(result);
});

const answered = Effect.fn(function* answered(hosted: Hosted) {
  const request = yield* HttpServerRequest.HttpServerRequest;
  if (request.url === CALLS_PATH) {
    return yield* answeredCall(hosted);
  }
  const asked = yield* HttpServerRequest.toWeb(request);
  const response = yield* answeredByGit(hosted, asked);
  return HttpServerResponse.fromWeb(response);
});

const repositoriesOn = Effect.fn(function* repositoriesOn(hosted: Hosted) {
  const context = yield* Effect.context<ChildProcessSpawner.ChildProcessSpawner>();
  const run = Effect.runPromiseWith(context);
  const asked = (method: string, name: string, args: readonly unknown[]): Promise<unknown> =>
    run(
      Schema.decodeUnknownEffect(Call)({ method, name, args }).pipe(
        Effect.flatMap((call) => answerTo(hosted, call)),
      ),
    );
  const repositoryNamed = (name: string): Readonly<Record<string, unknown>> =>
    Rec.fromEntries(
      pipe(
        METHODS,
        Arr.map((method) => [
          method,
          (...args: readonly unknown[]): Promise<unknown> => asked(method, name, args),
        ]),
      ),
    );
  return yield* Schema.decodeUnknownEffect(Repositories)({
    create: (name: string, options: unknown) => asked("create", name, [options]),
    get: (name: string) => Promise.resolve(repositoryNamed(name)),
  });
});

/** @hime5 worker-runtime.git-server.server.serving */
const serving = Effect.gen(function* serve() {
  const fs = yield* FileSystem.FileSystem;
  const root = yield* fs.makeTempDirectoryScoped({ prefix: "worker-runtime-git-" });
  const server = yield* HttpServer.HttpServer;
  const origin = HttpServer.formatAddress(server.address);
  const hosted: Hosted = { root, origin, grants: MutableHashMap.empty() };
  yield* HttpServer.serveEffect(answered(hosted));
  return { repositories: yield* repositoriesOn(hosted), binding: bindingTo(origin) };
});

/**
 * @hime5 worker-runtime.git-server.server.git-server
 * @stability experimental
 */
export const gitServer = layerTest.pipe(
  Layer.merge(nodeServices),
  Layer.build,
  Effect.flatMap((services) => serving.pipe(Effect.provideContext(services))),
);
