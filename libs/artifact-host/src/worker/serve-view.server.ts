import { Effect, Option, String as Str, pipe } from "effect";

import { settings } from "#/host/index.server.ts";
import type { Host } from "#/host/index.server.ts";
import type { Database } from "#/store/index.server.ts";

import { mayView } from "./page-access.server.ts";

/** @hime5 artifact-host.worker.serve-view.fetcher */
export type Fetcher = (request: Request) => Promise<Response>;

/** @hime5 artifact-host.worker.serve-view.bridge-path */
const BRIDGE_PATH = "/bridge.js";

/** @hime5 artifact-host.worker.serve-view.missing */
const MISSING = 404;

/** @hime5 artifact-host.worker.serve-view.local-host */
const LOCAL_HOST = "localhost";

/** @hime5 artifact-host.worker.serve-view.own-frames */
const OWN_FRAMES = "frame-src 'self'";

const answered = (fetcher: Fetcher, request: Request): Effect.Effect<Response> =>
  Effect.promise(() => fetcher(request));

const inside = (request: Request): Request => {
  const { origin } = new URL(request.url);
  const url = new URL(request.url);
  url.hostname = LOCAL_HOST;
  const inner = new Request(url, request);
  if (request.headers.get("origin") === origin) {
    inner.headers.set("origin", url.origin);
  }
  return inner;
};

const isPage = ({ headers }: Response): boolean =>
  pipe(headers.get("content-type") ?? "", Str.startsWith("text/html"));

const isFile = (request: Request, pathname: string): boolean => {
  const accept = request.headers.get("accept") ?? "";
  return pipe(pathname, Str.includes(".")) && !pipe(accept, Str.includes("text/html"));
};

const framing = (policy: string, contentDomain: Option.Option<string>): string =>
  Option.match(contentDomain, {
    onNone: () => policy,
    onSome: (domain) => pipe(policy, Str.replace(OWN_FRAMES, `${OWN_FRAMES} https://*.${domain}`)),
  });

const pageAnswer = (
  request: Request,
  answer: Response,
): Effect.Effect<Response, never, Database | Host> =>
  Effect.gen(function* shapePage() {
    const { contentDomain } = yield* settings;
    const seen = yield* mayView(request);
    const headers = new Headers(answer.headers);
    headers.set(
      "content-security-policy",
      framing(headers.get("content-security-policy") ?? "", contentDomain),
    );
    headers.set("cache-control", "no-store");
    headers.set("x-robots-tag", "noindex, nofollow");
    if (seen) {
      return new Response(answer.body, { status: answer.status, headers });
    }
    return new Response(answer.body, { status: MISSING, headers });
  });

const bridgeAnswer = (assets: Fetcher, request: Request): Effect.Effect<Response> =>
  answered(assets, request).pipe(
    Effect.map(
      (file) =>
        new Response(file.body, {
          status: file.status,
          headers: {
            "content-type": "text/javascript; charset=utf-8",
            "cache-control": "public, max-age=300",
            "cross-origin-resource-policy": "cross-origin",
            "x-content-type-options": "nosniff",
          },
        }),
    ),
  );

/** @stability experimental */
export const serveView = (
  request: Request,
  { assets, viewer }: Readonly<{ assets: Fetcher; viewer: Fetcher }>,
): Effect.Effect<Response, never, Database | Host> => {
  const { pathname } = new URL(request.url);
  if (pathname === BRIDGE_PATH) {
    return bridgeAnswer(assets, request);
  }
  if (isFile(request, pathname)) {
    return answered(assets, request);
  }
  return answered(viewer, inside(request)).pipe(
    Effect.filterOrElse(
      (answer) => !isPage(answer),
      (answer) => pageAnswer(request, answer),
    ),
  );
};
