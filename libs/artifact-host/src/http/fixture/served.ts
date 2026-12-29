import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { Effect, Option, Schema } from "effect";

import type { Host } from "#/host/index.server.ts";
import { serveHost } from "#/http/index.server.ts";
import type { Database } from "#/store/index.server.ts";

/** @hime5 artifact-host.http.fixture.served.app */
const APP = "https://app.example.com";

/** @hime5 artifact-host.http.fixture.served.owner */
export const OWNER = { authorization: "Bearer test-owner-token" } as const;

/** @hime5 artifact-host.http.fixture.served.page */
export const PAGE = "<!doctype html><title>Plan</title><p>Plan</p>";

export const fetched = (
  path: string,
  init: RequestInit,
): Effect.Effect<Response, never, Database | Host> =>
  serveHost(new Request(new URL(path, APP), init)).pipe(
    Effect.map(Option.getOrElse(() => new Response("viewer"))),
  );

export const textOf = (response: Response): Effect.Effect<string> =>
  Effect.promise(() => response.text());

/** @hime5 artifact-host.http.fixture.served.contents */
const Contents = Schema.Struct({
  content: Schema.NonEmptyArray(Schema.Struct({ text: Schema.String })),
});

export const connected = Effect.fn(function* connected(
  headers: Readonly<Record<string, string>>,
  path: string,
) {
  const services = yield* Effect.context<Database | Host>();
  const runInside = Effect.runPromiseWith(services);
  const client = new Client({ name: "test", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(new URL(path, APP), {
    requestInit: { headers },
    fetch: (url, init): Promise<Response> => runInside(fetched(url.toString(), init ?? {})),
  });
  yield* Effect.promise(() => client.connect(transport));
  return client;
});

export const called = (
  client: Client,
  name: string,
  given: Readonly<Record<string, unknown>>,
): Effect.Effect<string> =>
  Effect.promise(() => client.callTool({ name, arguments: given })).pipe(
    Effect.flatMap(Schema.decodeUnknownEffect(Contents)),
    Effect.map(({ content: [{ text }] }) => text),
    Effect.orDie,
  );
