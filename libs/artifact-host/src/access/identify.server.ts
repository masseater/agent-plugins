import { and, eq, isNull } from "drizzle-orm";
import { Array as Arr, Effect, Option, String as Str, pipe } from "effect";
import type { JWTPayload } from "jose";
import { jwtVerify } from "jose";

import { TOKEN_SCOPE } from "#/contract/index.ts";
import { refused, sameText, settings, signatureOf } from "#/host/index.server.ts";
import type { AccessGate, Host, HostError } from "#/host/index.server.ts";
import { apiTokens, query } from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";

import { GUEST } from "./actor.ts";
import type { Actor } from "./actor.ts";

/** @hime5 artifact-host.access.identify.bearer */
const BEARER = "Bearer ";

/** @hime5 artifact-host.access.identify.access-header */
const ACCESS_HEADER = "cf-access-jwt-assertion";

/** @hime5 artifact-host.access.identify.access-cookie */
const ACCESS_COOKIE = "CF_Authorization=";

/** @hime5 artifact-host.access.identify.owners-agent */
const OWNERS_AGENT: Actor = { kind: "token", scope: TOKEN_SCOPE.agent, id: "signed-in" };

/** @hime5 artifact-host.access.identify.unknown-token */
const unknownToken = refused("The access token is not valid.");

const storedToken = Effect.fn(function* storedToken(
  token: string,
): Effect.fn.Return<Actor, HostError, Database | Host> {
  const hash = yield* signatureOf(token);
  const rows = yield* query((db) =>
    db
      .select()
      .from(apiTokens)
      .where(and(eq(apiTokens.hash, hash), isNull(apiTokens.revokedAt))),
  );
  const { id, scope } = yield* Effect.fromOption(Arr.head(rows)).pipe(
    Effect.mapError(() => unknownToken),
  );
  return { kind: "token", scope, id };
});

export const actorOfToken = Effect.fn(function* actorOfToken(
  token: string,
): Effect.fn.Return<Actor, HostError, Database | Host> {
  const { ownerToken } = yield* settings;
  const isOwner = yield* sameText(token, ownerToken);
  if (isOwner && ownerToken !== "") {
    return { kind: "token", scope: TOKEN_SCOPE.owner, id: "owner" };
  }
  return yield* storedToken(token);
});

const cookieToken = (headers: Headers): Option.Option<string> =>
  pipe(
    headers.get("cookie") ?? "",
    Str.split(";"),
    Arr.map(Str.trim),
    Arr.findFirst(Str.startsWith(ACCESS_COOKIE)),
    Option.map(Str.slice(ACCESS_COOKIE.length)),
  );

const emailIn = ({ email }: JWTPayload): Option.Option<string> =>
  pipe(
    Option.fromNullishOr(email),
    Option.filter((value) => typeof value === "string"),
    Option.map(Str.toLowerCase),
  );

const verifiedEmail = (
  { issuer, audience, keys }: AccessGate,
  token: string,
): Effect.Effect<Option.Option<string>> =>
  Effect.tryPromise({
    try: () => jwtVerify(token, keys, { issuer, audience, algorithms: ["RS256"] }),
    catch: (cause) => refused(String(cause)),
  }).pipe(
    Effect.map(({ payload }) => emailIn(payload)),
    Effect.tapError(({ message }) =>
      Effect.logWarning("artifact-host.sign-in-rejected", { reason: message }),
    ),
    Effect.orElseSucceed(() => Option.none()),
  );

const personOf = Effect.fn(function* personOf(
  headers: Headers,
): Effect.fn.Return<Actor, never, Host> {
  const { access } = yield* settings;
  const token = pipe(
    Option.fromNullishOr(headers.get(ACCESS_HEADER)),
    Option.orElse(() => cookieToken(headers)),
  );
  const claim = Option.all({ access, token });
  if (Option.isNone(claim)) {
    return GUEST;
  }
  const email = yield* verifiedEmail(claim.value.access, claim.value.token);
  return Option.match(email, {
    onNone: () => GUEST,
    onSome: (address): Actor => ({ kind: "person", email: address }),
  });
});

export const identify = (headers: Headers): Effect.Effect<Actor, HostError, Database | Host> => {
  const authorization = headers.get("authorization") ?? "";
  if (pipe(authorization, Str.startsWith(BEARER))) {
    return actorOfToken(pipe(authorization, Str.slice(BEARER.length), Str.trim));
  }
  return personOf(headers);
};

const ownersAgent = Effect.fn(function* ownersAgent(
  headers: Headers,
): Effect.fn.Return<Option.Option<Actor>, never, Host> {
  const { agentAccess, owners } = yield* settings;
  const claim = Option.all({
    gate: agentAccess,
    token: Option.fromNullishOr(headers.get(ACCESS_HEADER)),
  });
  if (Option.isNone(claim)) {
    return Option.none();
  }
  const email = yield* verifiedEmail(claim.value.gate, claim.value.token);
  return email.pipe(
    Option.filter((address) => pipe(owners, Arr.contains(address))),
    Option.as(OWNERS_AGENT),
  );
});

export const identifyAgent = (headers: Headers): Effect.Effect<Actor, HostError, Database | Host> =>
  ownersAgent(headers).pipe(
    Effect.flatMap(
      Option.match({
        onNone: () => identify(headers),
        onSome: (agent) => Effect.succeed(agent),
      }),
    ),
  );
