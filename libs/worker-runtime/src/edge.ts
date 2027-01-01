import { Loopback } from "@alchemy.run/cloudflare-runtime/core/globals/Loopback";
import { Service } from "@alchemy.run/cloudflare-runtime/core/Plugin";
import type { PluginConfig } from "@alchemy.run/cloudflare-runtime/core/Plugin";
import { PluginContext } from "@alchemy.run/cloudflare-runtime/core/PluginContext";
import { Array as Arr, Effect, Option, Record as Rec, pipe } from "effect";
import { HttpServerRequest, HttpServerResponse } from "effect/http";

/** @hime5 worker-runtime.edge.url-header */
export const URL_HEADER = "x-url-under-test";

/** @hime5 worker-runtime.edge.compatibility-date */
const COMPATIBILITY_DATE = "2026-12-01";

/** @hime5 worker-runtime.edge.next */
const NEXT = "NEXT";

/** @hime5 worker-runtime.edge.incoming */
const INCOMING = `export default {
  fetch(request, env) {
    const url = request.headers.get("${URL_HEADER}");
    if (url === null) {
      return env.${NEXT}.fetch(request);
    }
    const headers = new Headers(request.headers);
    headers.delete("${URL_HEADER}");
    headers.set("host", new URL(url).host);
    return env.${NEXT}.fetch(new Request(new Request(url, request), { headers }));
  },
};`;

/** @hime5 worker-runtime.edge.outgoing */
const OUTGOING = `export default {
  fetch(request, env) {
    const headers = new Headers(request.headers);
    headers.set("${URL_HEADER}", request.url);
    return env.${NEXT}.fetch(new Request(request, { headers }));
  },
};`;

/** @hime5 worker-runtime.edge.answer */
export type Answer = (url: string, body: string) => unknown;

/** @hime5 worker-runtime.edge.edge-of */
type EdgeOf = Readonly<{
  answer?: Answer | undefined;
  services?: Readonly<Record<string, string>> | undefined;
}>;

export class Edge extends Service<Edge>()("cloudflare-runtime/plugin/WorkerUnderTest") {}

/** @hime5 worker-runtime.edge.names */
const NAMES = { incoming: "under-test:incoming", outgoing: "under-test:outgoing" } as const;

export const serviceOf = (binding: string): string => `under-test:${binding}`;

/** @hime5 worker-runtime.edge.worker-source */
type WorkerSource = Readonly<{
  compatibilityDate: string;
  modules: { name: string; esModule: string }[];
}>;

const workerOf = (source: string): WorkerSource => ({
  compatibilityDate: COMPATIBILITY_DATE,
  modules: [{ name: "index.js", esModule: source }],
});

const answeredBy = Effect.fn(function* answeredBy(answer: Answer) {
  const request = yield* HttpServerRequest.HttpServerRequest;
  const body = yield* request.text;
  return yield* HttpServerResponse.json(answer(request.headers[URL_HEADER] ?? "", body));
});

const outgoingTo = Effect.fn(function* outgoingTo(answer: Answer) {
  const context = yield* PluginContext;
  const loopback = yield* context.get(Loopback);
  const service = yield* loopback.api.route(NAMES.outgoing, answeredBy(answer));
  return {
    services: [
      {
        name: NAMES.outgoing,
        worker: { ...workerOf(OUTGOING), bindings: [{ name: NEXT, service }] },
      },
    ],
    userWorker: { globalOutbound: { name: NAMES.outgoing } },
  } satisfies PluginConfig;
});

export const edgeOf = ({ answer, services = {} }: EdgeOf): Edge["Service"] => ({
  middlewares: [
    { name: NAMES.incoming, order: -3, worker: workerOf(INCOMING), upstreamBindingName: NEXT },
  ],
  services: pipe(
    Rec.toEntries(services),
    Arr.map(([binding, source]) => ({ name: serviceOf(binding), worker: workerOf(source) })),
  ),
  defer: Option.match(Option.fromUndefinedOr(answer), {
    onNone: () => Effect.succeed({}),
    onSome: outgoingTo,
  }),
});
