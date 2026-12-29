import { Application } from "@alchemy.run/cloudflare/Access";
import type { ApplicationProps } from "@alchemy.run/cloudflare/Access";
import { Array as Arr, Effect, Option, pipe } from "effect";

import type { ArtifactHostProps, SignIn } from "./props.ts";

/** @hime5 artifact-host.deploy.sign-in.session */
const SESSION = "720h";

/** @hime5 artifact-host.deploy.sign-in.access-token-lifetime */
const ACCESS_TOKEN_LIFETIME = "1h";

/** @hime5 artifact-host.deploy.sign-in.agent-callbacks */
const AGENT_CALLBACKS = ["https://claude.ai/api/mcp/auth_callback"] as const;

/** @hime5 artifact-host.deploy.sign-in.gate */
type Gate = Readonly<{ id: string; page: string }> &
  Pick<ApplicationProps, "name" | "policies" | "pathCookieAttribute" | "oauthConfiguration">;

const audienceOf = Effect.fn(function* audienceOf(
  { identityProviders }: SignIn,
  { id, page, ...props }: Gate,
) {
  const { aud } = yield* Application(id, {
    type: "self_hosted",
    domain: page,
    destinations: [{ type: "public", uri: page }],
    sessionDuration: SESSION,
    sameSiteCookieAttribute: "lax",
    httpOnlyCookieAttribute: true,
    ...Option.match(Option.fromUndefinedOr(identityProviders), {
      onNone: () => ({}),
      onSome: (allowed) => ({ allowedIdps: [...allowed] }),
    }),
    ...props,
  });
  return aud;
});

const peopleGate = ({ name, domain }: ArtifactHostProps): Gate => ({
  id: "ArtifactHostSignIn",
  page: `${domain}/login`,
  name: `${name}-sign-in`,
  pathCookieAttribute: false,
  policies: [{ name: `${name}-anyone`, decision: "allow", include: ["everyone"] }],
});

const agentGate = (
  { name, domain, owners }: ArtifactHostProps,
  { agentCallbacks = [] }: SignIn,
): Gate => ({
  id: "ArtifactHostAgentSignIn",
  page: `${domain}/mcp`,
  name: `${name}-agent-sign-in`,
  policies: [
    {
      name: `${name}-owners`,
      decision: "allow",
      include: pipe(
        owners,
        Arr.map((email) => ({ email })),
      ),
    },
  ],
  oauthConfiguration: {
    enabled: true,
    grant: { accessTokenLifetime: ACCESS_TOKEN_LIFETIME, sessionDuration: SESSION },
    dynamicClientRegistration: {
      enabled: true,
      allowedUris: [...AGENT_CALLBACKS, ...agentCallbacks],
      allowAnyOnLocalhost: true,
      allowAnyOnLoopback: true,
    },
  },
});

/** @stability experimental */
export const signInBindings = Effect.fn(function* signInBindings(
  props: ArtifactHostProps,
  signIn: SignIn,
) {
  const {
    teamDomain,
    audience = yield* audienceOf(signIn, peopleGate(props)),
    agentAudience = yield* audienceOf(signIn, agentGate(props, signIn)),
  } = signIn;
  return {
    ACCESS_TEAM_DOMAIN: teamDomain,
    ACCESS_AUDIENCE: audience,
    ACCESS_AGENT_AUDIENCE: agentAudience,
  };
});
