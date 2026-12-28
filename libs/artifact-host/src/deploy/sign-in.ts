import { Application } from "@alchemy.run/cloudflare/Access";
import { Effect, Option } from "effect";

import type { ArtifactHostProps, SignIn } from "./props.ts";

/** @hime5 artifact-host.deploy.sign-in.session */
const SESSION = "720h";

const application = Effect.fn(function* application(
  { name, domain }: ArtifactHostProps,
  { identityProviders }: SignIn,
) {
  const page = `${domain}/login`;
  const { aud } = yield* Application("ArtifactHostSignIn", {
    name: `${name}-sign-in`,
    type: "self_hosted",
    domain: page,
    destinations: [{ type: "public", uri: page }],
    sessionDuration: SESSION,
    pathCookieAttribute: false,
    sameSiteCookieAttribute: "lax",
    httpOnlyCookieAttribute: true,
    policies: [{ name: `${name}-anyone`, decision: "allow", include: ["everyone"] }],
    ...Option.match(Option.fromUndefinedOr(identityProviders), {
      onNone: () => ({}),
      onSome: (allowed) => ({ allowedIdps: [...allowed] }),
    }),
  });
  return aud;
});

/** @stability experimental */
export const signInBindings = Effect.fn(function* signInBindings(
  props: ArtifactHostProps,
  signIn: SignIn,
) {
  const { teamDomain, audience = yield* application(props, signIn) } = signIn;
  return { ACCESS_TEAM_DOMAIN: teamDomain, ACCESS_AUDIENCE: audience };
});
