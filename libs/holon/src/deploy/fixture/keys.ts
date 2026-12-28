import { Effect } from "effect";
import { SignJWT, exportJWK, generateKeyPair } from "jose";

import { SIGN_IN } from "./planned.ts";

/** @hime5 holon.deploy.fixture.keys.issuer */
const ISSUER = `https://${SIGN_IN.teamDomain}`;

/** @hime5 holon.deploy.fixture.keys.keys */
export const keys = Effect.gen(function* makeKeys() {
  const pair = yield* Effect.promise(() => generateKeyPair("RS256"));
  const jwk = yield* Effect.promise(() => exportJWK(pair.publicKey));
  const token = yield* Effect.promise(() =>
    new SignJWT({ email: "owner@example.com" })
      .setProtectedHeader({ alg: "RS256", kid: "key" })
      .setIssuer(ISSUER)
      .setAudience(SIGN_IN.audience)
      .setExpirationTime("1h")
      .sign(pair.privateKey),
  );
  return { token, certs: { keys: [{ ...jwk, alg: "RS256", kid: "key" }] } };
});
