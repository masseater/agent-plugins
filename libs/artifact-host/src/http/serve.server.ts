import { Array as Arr, Effect, Option, String as Str, flow, pipe } from "effect";

import { GUEST, identify, identifyAgent } from "#/access/index.server.ts";
import type { Publishing } from "#/artifact/index.server.ts";
import { placeOnApp, placeOnContentDomain, serveRaw } from "#/delivery/index.server.ts";
import { missing, settings } from "#/host/index.server.ts";
import type { Host, HostError } from "#/host/index.server.ts";
import { serveMcp } from "#/mcp/index.server.ts";
import type { Database } from "#/store/index.server.ts";
import { gitOperationAt, receiveBlob, relayGit, uploadPassAt } from "#/transfer/index.server.ts";

import { serveApi } from "./api.server.ts";
import { listeningAt } from "./listen.server.ts";

/** @hime5 artifact-host.http.serve.found */
const FOUND = 302;

/** @hime5 artifact-host.http.serve.statuses */
const STATUSES = { missing: 404, refused: 401, rejected: 400 } as const;

/** @hime5 artifact-host.http.serve.mcp-paths */
const MCP_PATHS = ["/mcp", "/api/mcp"] as const;

/** @hime5 artifact-host.http.serve.route */
type Route = (request: Request, url: URL) => Option.Option<Publishing<Response>>;

const refusal = ({ reason, message }: HostError): Response =>
  Response.json(
    { error: message },
    {
      status: STATUSES[reason],
      headers: {
        "cache-control": "no-store",
        "www-authenticate": 'Basic realm="artifact-host"',
        "x-robots-tag": "noindex, nofollow",
      },
    },
  );

const gitRoute: Route = (request, url) =>
  gitOperationAt(url).pipe(Option.map((operation) => relayGit(request, operation)));

const uploadRoute: Route = (request, url) =>
  uploadPassAt(url).pipe(
    Option.filter(() => request.method === "PUT"),
    Option.map((pass) => receiveBlob(request, pass)),
    Option.map(Effect.map((saved) => Response.json(saved))),
  );

const rawRoute: Route = (request, url) =>
  placeOnApp(url).pipe(
    Option.map((place) =>
      identify(request.headers).pipe(Effect.flatMap((actor) => serveRaw(request, place, actor))),
    ),
  );

const mcpRoute: Route = (request, { pathname }) =>
  Option.some(pathname).pipe(
    Option.filter((path) =>
      pipe(
        MCP_PATHS,
        Arr.some((served) => served === path),
      ),
    ),
    Option.map(() =>
      identifyAgent(request.headers).pipe(Effect.flatMap((actor) => serveMcp(request, actor))),
    ),
  );

const listenRoute: Route = (request, { pathname }) =>
  listeningAt(pathname).pipe(Option.map((serve) => serve(request)));

const apiRoute: Route = (request, { pathname }) =>
  Option.some(pathname).pipe(
    Option.filter(Str.startsWith("/api/")),
    Option.map(() =>
      identify(request.headers).pipe(Effect.flatMap((actor) => serveApi(request, actor))),
    ),
  );

const loginRoute: Route = (_request, { pathname, searchParams, origin }) =>
  Option.some(pathname).pipe(
    Option.filter((path) => path === "/login"),
    Option.map(() => {
      const next = new URL(searchParams.get("next") ?? "/", origin);
      const location = `${origin}${next.pathname}${next.search}`;
      return Effect.succeed(new Response("", { status: FOUND, headers: { location } }));
    }),
  );

/** @hime5 artifact-host.http.serve.routes */
const ROUTES = [
  gitRoute,
  uploadRoute,
  rawRoute,
  mcpRoute,
  listenRoute,
  apiRoute,
  loginRoute,
] as const;

const contentRoute = (request: Request, url: URL, domain: string): Publishing<Response> =>
  Option.match(placeOnContentDomain(url, domain), {
    onNone: () => Effect.fail(missing()),
    onSome: (place) => serveRaw(request, place, GUEST),
  });

const routeFor = (
  request: Request,
  url: URL,
): Effect.Effect<Option.Option<Publishing<Response>>, never, Host> =>
  settings.pipe(
    Effect.map(({ contentDomain }) =>
      contentDomain.pipe(
        Option.filter((domain) => pipe(url.hostname, Str.endsWith(`.${domain}`))),
        Option.map((domain) => contentRoute(request, url, domain)),
        Option.orElse(() =>
          pipe(
            ROUTES,
            Arr.findFirst((route) => route(request, url)),
          ),
        ),
      ),
    ),
  );

export const serveHost = (
  request: Request,
): Effect.Effect<Option.Option<Response>, never, Database | Host> =>
  routeFor(request, new URL(request.url)).pipe(
    Effect.flatMap(
      Option.match({
        onNone: () => Effect.succeedNone,
        onSome: (work) =>
          work.pipe(Effect.catchTag("HostError", flow(refusal, Effect.succeed)), Effect.asSome),
      }),
    ),
  );
