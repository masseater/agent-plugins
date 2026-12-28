import type { Worker, WorkerPlacement } from "@alchemy.run/cloudflare/Workers";
import type { Input } from "alchemy/Input";
import type { Redacted } from "effect";

/**
 * @hime5 artifact-host.deploy.props.location
 * @stability experimental
 */
export type Location = "apac" | "eeur" | "enam" | "oc" | "weur" | "wnam";

/**
 * @hime5 artifact-host.deploy.props.sign-in
 * @stability experimental
 */
export type SignIn = Readonly<{
  teamDomain: Input<string>;
  audience?: Input<string>;
  identityProviders?: readonly Input<string>[];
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
  openRouterApiKey?: Redacted.Redacted;
  location?: Location;
  placement?: WorkerPlacement;
  cpuMs?: number;
}>;

/**
 * @hime5 artifact-host.deploy.props.artifact-host
 * @stability experimental
 */
export type ArtifactHost = Readonly<{ worker: Worker; url: string; mcp: string }>;
