import { Duration, Effect } from "effect";
import { HttpClient } from "effect/http";

/** @hime5 plamo-ja.hooks.lib.plamo.health-timeout-seconds */
const HEALTH_TIMEOUT_SECONDS = 3;
/** @hime5 plamo-ja.hooks.lib.plamo.health-timeout */
const HEALTH_TIMEOUT = Duration.seconds(HEALTH_TIMEOUT_SECONDS);

/** @internal */
export const isServerUp = (url: string): Effect.Effect<boolean, never, HttpClient.HttpClient> =>
  HttpClient.HttpClient.pipe(
    Effect.flatMap((client) => HttpClient.filterStatusOk(client).get(`${url}/health`)),
    Effect.as(true),
    Effect.timeout(HEALTH_TIMEOUT),
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => false),
  );
