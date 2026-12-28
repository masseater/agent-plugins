import type { D1Database } from "@cloudflare/workers-types";
import { run } from "@r_masseater/workers-otel/workers-tracing/effect";
import { env, waitUntil } from "cloudflare:workers";
import { Effect, Layer, Option, Predicate, Schema, String as Str, pipe } from "effect";
import { FetchHttpClient } from "effect/http";
import { createRemoteJWKSet } from "jose";

import { Gate } from "#/access/index.server.ts";
import { databaseOf } from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";
import { postingWaker } from "#/wake/index.server.ts";
import type { Background, Waker } from "#/wake/index.server.ts";

const isD1 = (value: unknown): value is D1Database => Predicate.hasProperty(value, "prepare");

/** @hime5 holon.live.bindings */
const Bindings = Schema.Struct({
  DB: Schema.declare(isD1),
  ACCESS_TEAM_DOMAIN: Schema.NonEmptyString,
  ACCESS_AUDIENCE: Schema.NonEmptyString,
  WAKE_URL: Schema.optionalKey(Schema.String),
  WAKE_SECRET: Schema.optionalKey(Schema.String),
});

const given = (value: string | undefined): Option.Option<string> =>
  pipe(Option.fromUndefinedOr(value), Option.filter(Str.isNonEmpty));

const background: Background = (work) =>
  Effect.sync(() => {
    waitUntil(work.pipe(run));
  });

const layerFrom = (bindings: typeof Bindings.Type): Layer.Layer<Database | Gate | Waker> => {
  const issuer = `https://${bindings.ACCESS_TEAM_DOMAIN}`;
  const certs = new URL("/cdn-cgi/access/certs", issuer);
  const gate = Gate.of({
    issuer,
    audience: bindings.ACCESS_AUDIENCE,
    keys: createRemoteJWKSet(certs),
  });
  const url = given(bindings.WAKE_URL);
  const secret = given(bindings.WAKE_SECRET);
  return Layer.mergeAll(
    databaseOf(bindings.DB),
    Layer.succeed(Gate, gate),
    postingWaker(Option.all({ url, secret }), background).pipe(
      Layer.provide(FetchHttpClient.layer),
    ),
  );
};

/** @hime5 holon.live.live-layer */
export const liveLayer = Schema.decodeUnknownEffect(Bindings)(env).pipe(
  Effect.orDie,
  Effect.map(layerFrom),
  Layer.unwrap,
);
