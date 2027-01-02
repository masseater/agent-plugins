import { makeRandom } from "alchemy/Random";
import { Effect, Option, Record as Rec } from "effect";

import type { ArtifactHostProps } from "./props.ts";

/** @stability experimental */
export const secretsOf = Effect.fn(function* secretsOf({
  ownerToken,
  screening,
  webhook,
}: ArtifactHostProps) {
  return {
    SIGNING_KEY: yield* makeRandom("ArtifactHostSigningKey"),
    ...Rec.getSomes({
      OWNER_TOKEN: Option.fromUndefinedOr(ownerToken),
      OPENROUTER_API_KEY: Option.fromUndefinedOr(screening).pipe(
        Option.map(({ openRouterApiKey }) => openRouterApiKey),
      ),
      AI_GATEWAY_TOKEN: Option.fromUndefinedOr(screening).pipe(Option.map(({ token }) => token)),
      EVENT_WEBHOOK_SECRET: Option.fromUndefinedOr(webhook).pipe(
        Option.map(({ secret }) => secret),
      ),
    }),
  };
});
