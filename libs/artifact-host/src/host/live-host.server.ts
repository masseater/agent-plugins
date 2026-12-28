import { Effect, Layer, Option, pipe } from "effect";
import { Digest, Mac, SecureRandom } from "effect/crypto";
import { Hex } from "effect/encoding";
import { FetchHttpClient, HttpClient, HttpClientRequest, HttpClientResponse } from "effect/http";

import { rejected } from "./host-error.ts";
import { Host } from "./host.server.ts";
import type { HostShape } from "./host.server.ts";
import { Screener } from "./screen.server.ts";

/** @hime5 artifact-host.host.live-host.live-services */
const liveServices = Layer.mergeAll(
  Digest.layerWebCrypto,
  Mac.layerWebCrypto.pipe(Layer.provide(SecureRandom.layerWebCrypto)),
  SecureRandom.layerWebCrypto,
  FetchHttpClient.layer,
);

/** @hime5 artifact-host.host.live-host.unreachable */
const unreachable = { status: 502 } as const;

/** @hime5 artifact-host.host.live-host.given-host */
type GivenHost = Omit<HostShape, "primitives" | "send" | "screen">;

/** @hime5 artifact-host.host.live-host.primitives */
const primitives = Effect.gen(function* buildPrimitives() {
  const digest = yield* Digest.Digest;
  const mac = yield* Mac.Mac;
  const random = yield* SecureRandom.SecureRandom;
  const built: HostShape["primitives"] = {
    sha1: (content) => digest.digest(Digest.sha1, content).pipe(Effect.orDie),
    hmac: (secret, content) =>
      Mac.key(Mac.hmacSha256, secret).pipe(
        Effect.flatMap((key) => mac.sign(key, content)),
        Effect.orDie,
      ),
    sameBytes: Mac.timingSafeEqual,
    randomHex: (bytes) => random.randomBytes(bytes).pipe(Effect.map(Hex.encode)),
  };
  return built;
});

/** @hime5 artifact-host.host.live-host.sender */
const sender = HttpClient.HttpClient.pipe(
  Effect.map(
    (client): HostShape["send"] =>
      (request) =>
        client.execute(HttpClientRequest.fromWeb(request)).pipe(
          Effect.mapBoth({
            onFailure: () => rejected("The request to the other server failed."),
            onSuccess: (response) =>
              pipe(
                HttpClientResponse.toWeb(response),
                Option.getOrElse(() => new Response("", unreachable)),
              ),
          }),
        ),
  ),
);

export const hostLayer = (given: GivenHost, screener: Layer.Layer<Screener>): Layer.Layer<Host> =>
  Layer.effect(
    Host,
    Effect.all({ primitives, send: sender, screen: Screener }, { concurrency: 1 }).pipe(
      Effect.map((made) => Host.of({ ...given, ...made })),
    ),
  ).pipe(Layer.provide(screener), Layer.provide(liveServices));
