import type { Artifacts, D1Database, R2Bucket } from "@cloudflare/workers-types";
import { run } from "@r_masseater/workers-otel/workers-tracing/effect";
import { env, waitUntil } from "cloudflare:workers";
import { Array as Arr, Effect, Layer, Option, Predicate, String as Str, pipe } from "effect";
import { createRemoteJWKSet } from "jose";

import { hostLayer, screenerLayer } from "./host/index.server.ts";
import type { Host, HostSettings, HostShape } from "./host/index.server.ts";
import { databaseOf } from "./store/index.server.ts";
import type { Database } from "./store/index.server.ts";

/**
 * @hime5 artifact-host.live.worker-bindings
 * @stability experimental
 */
export type WorkerBindings = Readonly<{
  ARTIFACTS: Artifacts;
  BLOBS: R2Bucket;
  DB: D1Database;
  APP_URL?: string;
  OWNER_EMAILS?: string;
  OWNER_TOKEN?: string;
  SIGNING_KEY?: string;
  CONTENT_DOMAIN?: string;
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUDIENCE?: string;
  ACCESS_AGENT_AUDIENCE?: string;
  EVENT_WEBHOOK_URL?: string;
  EVENT_WEBHOOK_SECRET?: string;
  OPENROUTER_API_KEY?: string;
  AI_GATEWAY_URL?: string;
  AI_GATEWAY_TOKEN?: string;
}>;

const given = (value: string | undefined): Option.Option<string> =>
  pipe(Option.fromUndefinedOr(value), Option.filter(Str.isNonEmpty));

const gateOf = (
  teamDomain: string | undefined,
  audienceTag: string | undefined,
): HostSettings["access"] =>
  Option.all({ team: given(teamDomain), audience: given(audienceTag) }).pipe(
    Option.map(({ team, audience }) => {
      const issuer = `https://${team}`;
      return {
        issuer,
        audience,
        keys: createRemoteJWKSet(new URL("/cdn-cgi/access/certs", issuer)),
      };
    }),
  );

/** @hime5 artifact-host.live.unset-url */
const UNSET_URL = "http://localhost";

const textOf = (value: string | undefined): string =>
  pipe(
    given(value),
    Option.getOrElse(() => ""),
  );

const settingsOf = (bindings: WorkerBindings): HostSettings => ({
  appUrl: new URL(
    pipe(
      given(bindings.APP_URL),
      Option.getOrElse(() => UNSET_URL),
    ),
  ).origin,
  contentDomain: given(bindings.CONTENT_DOMAIN),
  owners: pipe(
    textOf(bindings.OWNER_EMAILS),
    Str.split(","),
    Arr.map(Str.trim),
    Arr.filter(Str.isNonEmpty),
    Arr.map(Str.toLowerCase),
  ),
  access: gateOf(bindings.ACCESS_TEAM_DOMAIN, bindings.ACCESS_AUDIENCE),
  agentAccess: gateOf(bindings.ACCESS_TEAM_DOMAIN, bindings.ACCESS_AGENT_AUDIENCE),
  signingKey: textOf(bindings.SIGNING_KEY),
  ownerToken: textOf(bindings.OWNER_TOKEN),
  webhook: Option.all({
    url: given(bindings.EVENT_WEBHOOK_URL),
    secret: given(bindings.EVENT_WEBHOOK_SECRET),
  }),
});

const screeningOf = (bindings: WorkerBindings): Parameters<typeof screenerLayer>[0] =>
  Option.all({
    apiKey: given(bindings.OPENROUTER_API_KEY),
    url: given(bindings.AI_GATEWAY_URL),
    token: given(bindings.AI_GATEWAY_TOKEN),
  });

const background: HostShape["background"] = (work) =>
  Effect.sync(() => {
    waitUntil(work.pipe(run));
  });

const layerFrom = (bindings: WorkerBindings): Layer.Layer<Database | Host> => {
  const host = hostLayer(
    {
      background,
      repositories: bindings.ARTIFACTS,
      blobs: bindings.BLOBS,
      settings: settingsOf(bindings),
    },
    screenerLayer(screeningOf(bindings)),
  );
  return Layer.mergeAll(databaseOf(bindings.DB), host);
};

/** @hime5 artifact-host.live.unbound */
const UNBOUND = new Error("This Worker has no bindings. Deploy it with artifactHost.");

const isBound = (found: object): found is WorkerBindings => Predicate.isObject(found);

/**
 * @hime5 artifact-host.live.live-layer
 * @stability experimental
 */
export const liveLayer = Option.liftPredicate(env, isBound).pipe(
  Effect.fromOption,
  Effect.mapError(() => UNBOUND),
  Effect.orDie,
  Effect.map(layerFrom),
  Layer.unwrap,
);
