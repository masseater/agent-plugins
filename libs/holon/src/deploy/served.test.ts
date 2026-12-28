import { layer as fileSystem } from "@effect/platform-node/NodeFileSystem";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import type { CallToolResult } from "@modelcontextprotocol/client";
import { drizzle } from "drizzle-orm/d1";
import { migrate } from "drizzle-orm/d1/migrator";
import { Array as Arr, Effect, FileSystem, MutableRef, Schema } from "effect";
import type { PlatformError, Scope } from "effect";
import { FetchHttpClient, HttpClient } from "effect/http";
import { Miniflare, Response as WorkerResponse } from "miniflare";
import { expect, test } from "vite-plus/test";

import { readNotice } from "#/notice/index.ts";

import { SIGN_IN, WAKE, keys, plan } from "./fixture/index.ts";
import type { Worker } from "./fixture/index.ts";

/** @hime5 holon.deploy.served-test.forbidden */
const FORBIDDEN = 403;

/** @hime5 holon.deploy.served-test.entry */
const ENTRY = "index.js";

/** @hime5 holon.deploy.served-test.tool-count */
const TOOL_COUNT = 11;

/** @hime5 holon.deploy.served-test.structured */
const Structured = Schema.Struct({ id: Schema.Int, role: Schema.String });

const started = (
  worker: typeof Worker.Type,
  answer: (url: string, body: string) => unknown,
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
                  name: "holon",
                  compatibilityDate: worker.compatibility.date,
                  compatibilityFlags: [...worker.compatibility.flags],
                  manifest: { mainModule: ENTRY, modules: { [ENTRY]: { type: "esm", contents } } },
                  env: {
                    DB: { type: "d1", id: "data" },
                    ACCESS_TEAM_DOMAIN: { type: "text", value: SIGN_IN.teamDomain },
                    ACCESS_AUDIENCE: { type: "text", value: SIGN_IN.audience },
                    WAKE_URL: { type: "text", value: WAKE.url },
                    WAKE_SECRET: { type: "text", value: WAKE.secret },
                  },
                },
                dev: {
                  outboundService: {
                    type: "fetcher",
                    handler: (request) =>
                      request.text().then((body) => WorkerResponse.json(answer(request.url, body))),
                  },
                },
              },
            ],
          }),
      ),
      (miniflare) => Effect.promise(() => miniflare.dispose()),
    );
  });

/** @hime5 holon.deploy.served-test.deployed */
const deployed = Effect.gen(function* deploy() {
  const { Holon, HolonData } = yield* plan;
  const { token, certs } = yield* keys;
  const woken = MutableRef.make<readonly string[]>([]);
  const miniflare = yield* started(Holon, (url, body) => {
    if (url === WAKE.url) {
      MutableRef.update(woken, Arr.append(body));
      return {};
    }
    return certs;
  });
  const database = yield* Effect.promise(() => miniflare.getD1Database("DB"));
  yield* Effect.promise(() =>
    migrate(drizzle(database), { migrationsFolder: HolonData.migrations }),
  );
  const url = yield* Effect.promise(() => miniflare.ready);
  return { url: new URL("/mcp", url), token, woken };
});

const agentOf = (url: URL, token: string): Effect.Effect<Client> =>
  Effect.gen(function* connect() {
    const client = new Client({ name: "test", version: "1.0.0" });
    const transport = new StreamableHTTPClientTransport(url, {
      requestInit: { headers: { "cf-access-jwt-assertion": token } },
    });
    yield* Effect.promise(() => client.connect(transport));
    return client;
  });

/** @hime5 holon.deploy.served-test.call */
type Call = (
  name: string,
  input: Readonly<Record<string, unknown>>,
) => Effect.Effect<CallToolResult>;

const callerOf =
  (agent: Client): Call =>
  (name, input) =>
    Effect.promise(() => agent.callTool({ name, arguments: input }));

const noticesIn = Effect.fn(function* noticesIn(woken: MutableRef.MutableRef<readonly string[]>) {
  yield* Effect.sleep("200 millis");
  const bodies = MutableRef.get(woken);
  return yield* Effect.forEach(bodies, (body) => readNotice(body), { concurrency: 1 });
});

const registered = Effect.fn(function* registered(call: Call) {
  yield* call("save_role", { name: "director", kind: "director", takes: "Asks" });
  yield* call("save_role", { name: "triage", kind: "worker", takes: "All", isDefault: true });
  yield* call("save_member", { name: "boss", roles: ["director"] });
  yield* call("save_member", { name: "hand", roles: ["triage"] });
});

const finished = Effect.fn(function* finished(call: Call) {
  const { structuredContent } = yield* call("send_request", { as: "boss", text: "Do it" });
  const { id } = yield* Schema.decodeUnknownEffect(Structured)(structuredContent);
  yield* call("take_request", { as: "hand", id });
  yield* call("report_request", { as: "hand", id, attempt: 1, state: "done", text: "Made" });
  return id;
});

test("offers its tools through the published files", () =>
  Effect.gen(function* offers() {
    const { url, token } = yield* deployed;
    const agent = yield* agentOf(url, token);
    const { tools } = yield* Effect.promise(() => agent.listTools());

    expect(tools).toHaveLength(TOOL_COUNT);
  }).pipe(Effect.scoped, Effect.provide(fileSystem), Effect.runPromise));

test("passes a request from a director to a worker and wakes both", () =>
  Effect.gen(function* passes() {
    const { url, token, woken } = yield* deployed;
    const call = yield* agentOf(url, token).pipe(Effect.map(callerOf));
    yield* registered(call);
    const id = yield* finished(call);
    const replies = yield* call("read_replies", { as: "boss" });
    const refusal = yield* call("take_request", { as: "hand", id });
    const notices = yield* noticesIn(woken);

    expect(replies).toMatchObject({
      structuredContent: { requests: [{ id, state: "done", entries: [{ text: "Made" }] }] },
      content: [{ type: "text" }],
    });
    expect(refusal).toMatchObject({ isError: true });
    expect(notices).toMatchObject([
      { id: `request_${id}`, notify: ["hand"] },
      { notify: ["boss"] },
    ]);
  }).pipe(Effect.scoped, Effect.provide(fileSystem), Effect.runPromise));

test("turns away a request that did not pass Cloudflare Access", () =>
  Effect.gen(function* refuses() {
    const { url } = yield* deployed;
    const { status } = yield* HttpClient.post(url);

    expect(status).toBe(FORBIDDEN);
  }).pipe(Effect.scoped, Effect.provide([fileSystem, FetchHttpClient.layer]), Effect.runPromise));
