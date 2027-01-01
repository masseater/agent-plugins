import { layerRuntime } from "@alchemy.run/cloudflare-runtime/core/RuntimeServices";
import { Credentials } from "@distilled.cloud/cloudflare/Credentials";
import { layerUndici } from "@effect/platform-node/NodeHttpClient";
import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { Effect, Layer } from "effect";

/** @hime5 worker-runtime.local-runtime.no-account */
const noAccount = Effect.die(new Error("A Worker under test must not reach Cloudflare."));

/**
 * @hime5 worker-runtime.local-runtime.layer
 * @stability experimental
 */
export const localRuntime = layerRuntime({ api: { accountId: noAccount } }).pipe(
  Layer.provide(Layer.succeed(Credentials, noAccount)),
  Layer.provideMerge(layerUndici),
  Layer.provideMerge(nodeServices),
);
