import { Array as Arr, Effect, Option, Schema, pipe } from "effect";
import { jwtVerify } from "jose";
import type { JWTPayload } from "jose";

import { Gate } from "./gate.server.ts";

/** @hime5 holon.access.enter.access-header */
const ACCESS_HEADER = "cf-access-jwt-assertion";

/** @hime5 holon.access.enter.identity-claims */
const IDENTITY_CLAIMS = ["common_name", "email", "sub"] as const;

/** @hime5 holon.access.enter.client-headers */
const CLIENT_HEADERS = ["x-forwarded-user-agent", "user-agent"] as const;

const taggedError = Schema.TaggedError;

class Denied extends taggedError<Denied, { readonly brand: unique symbol }>()("Denied", {
  reason: Schema.String,
}) {}

const nonEmpty = Schema.decodeUnknownOption(Schema.NonEmptyString);

const principalIn = (claims: JWTPayload): Effect.Effect<string, Denied> =>
  pipe(
    IDENTITY_CLAIMS,
    Arr.findFirst((claim) => nonEmpty(claims[claim])),
    Effect.fromOption,
    Effect.mapError(() => Denied.make({ reason: "The token names nobody." })),
  );

export const enter = Effect.fn(function* enter(headers: Headers) {
  const { issuer, audience, keys } = yield* Gate;
  const token = yield* Effect.fromOption(nonEmpty(headers.get(ACCESS_HEADER))).pipe(
    Effect.mapError(() => Denied.make({ reason: "The request did not pass Cloudflare Access." })),
  );
  const { payload } = yield* Effect.tryPromise({
    try: () => jwtVerify(token, keys, { issuer, audience, algorithms: ["RS256"] }),
    catch: (cause) => Denied.make({ reason: String(cause) }),
  });
  return {
    verifiedSender: yield* principalIn(payload),
    client: pipe(
      CLIENT_HEADERS,
      Arr.findFirst((name) => nonEmpty(headers.get(name))),
      Option.getOrUndefined,
    ),
  };
});
