import { makeRandom } from "alchemy/Random";
import { Effect, Option, Record as Rec } from "effect";

import type { ArtifactHostProps } from "./props.ts";

/** @stability experimental */
export const secretsOf = Effect.fn(function* secretsOf({
  ownerToken,
  openRouterApiKey,
  webhook,
}: ArtifactHostProps) {
  return {
    SIGNING_KEY: yield* makeRandom("ArtifactHostSigningKey"),
    ...Rec.getSomes({
      OWNER_TOKEN: Option.fromUndefinedOr(ownerToken),
      OPENROUTER_API_KEY: Option.fromUndefinedOr(openRouterApiKey),
      EVENT_WEBHOOK_SECRET: Option.fromUndefinedOr(webhook).pipe(
        Option.map(({ secret }) => secret),
      ),
    }),
  };
});
