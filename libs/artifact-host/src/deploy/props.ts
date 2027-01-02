import type { BucketProps } from "@alchemy.run/cloudflare/R2";
import type { WorkerPlacement } from "@alchemy.run/cloudflare/Workers";
import type { Input } from "alchemy/Input";
import type { Redacted } from "effect";

/** @stability experimental */
export type Location = NonNullable<BucketProps["locationHint"]>;

/**
 * @hime5 artifact-host.deploy.props.sign-in
 * @stability experimental
 */
export type SignIn = Readonly<{
  teamDomain: Input<string>;
  audience?: Input<string>;
  identityProviders?: readonly Input<string>[];
  agentAudience?: Input<string>;
  agentCallbacks?: readonly string[];
}>;

/**
 * @hime5 artifact-host.deploy.props.screening-gateway
 * @stability experimental
 */
export type ScreeningGateway = Readonly<{
  url: string;
  token: Redacted.Redacted;
  openRouterApiKey: Redacted.Redacted;
}>;

/**
 * @hime5 artifact-host.deploy.props.artifact-host-props
 * @stability experimental
 */
export type ArtifactHostProps = Readonly<{
  name: string;
  domain: string;
  owners: readonly string[];
  signIn: SignIn;
  ownerToken?: Redacted.Redacted;
  contentDomain?: Readonly<{ name: string; zoneId: string }>;
  webhook?: Readonly<{ url: string; secret: Redacted.Redacted }>;
  screening?: ScreeningGateway;
  location?: Location;
  placement?: WorkerPlacement;
  cpuMs?: number;
}>;
