import { Effect, Layer, Option } from "effect";
import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair } from "jose";

/** @hime5 artifact-host.http.fixture.signed-in.issuer */
const ISSUER = "https://team.example.com";

/** @hime5 artifact-host.http.fixture.signed-in.owner-email */
export const OWNER_EMAIL = "owner@example.com";

/** @hime5 artifact-host.http.fixture.signed-in.audiences */
const AUDIENCES = { people: "people", agents: "agents" } as const;

/** @hime5 artifact-host.http.fixture.signed-in.made-keys */
const madeKeys = generateKeyPair("RS256", { extractable: true });

/** @hime5 artifact-host.http.fixture.signed-in.key-pair */
const keyPair = Effect.promise(() => madeKeys);

export const signedIn = (
  email: string,
  gate: keyof typeof AUDIENCES,
): Effect.Effect<Readonly<{ "cf-access-jwt-assertion": string }>> =>
  Effect.gen(function* sign() {
    const { privateKey } = yield* keyPair;
    const token = yield* Effect.promise(() =>
      new SignJWT({ email })
        .setProtectedHeader({ alg: "RS256" })
        .setIssuer(ISSUER)
        .setAudience(AUDIENCES[gate])
        .setExpirationTime("1h")
        .sign(privateKey),
    );
    return { "cf-access-jwt-assertion": token };
  });

/** @hime5 artifact-host.http.fixture.signed-in.gated */
export const gated = Layer.unwrap(
  Effect.gen(function* gate() {
    const { publicKey } = yield* keyPair;
    const key = yield* Effect.promise(() => exportJWK(publicKey));
    const keys = createLocalJWKSet({ keys: [key] });
    return artifactHost.layerOf({
      settings: {
        access: Option.some({ issuer: ISSUER, audience: AUDIENCES.people, keys }),
        agentAccess: Option.some({ issuer: ISSUER, audience: AUDIENCES.agents, keys }),
      },
    });
  }),
);
