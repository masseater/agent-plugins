import type { Database, DatabaseProps } from "@alchemy.run/cloudflare/D1";
import type { WorkerPlacement } from "@alchemy.run/cloudflare/Workers";
import type { Input } from "alchemy/Input";
import type { Redacted } from "effect";

/**
 * @hime5 holon.deploy.props.sign-in
 * @stability experimental
 */
export type SignIn = Readonly<{ teamDomain: Input<string>; audience: Input<string> }>;

/**
 * @hime5 holon.deploy.props.wake
 * @stability experimental
 */
export type Wake = Readonly<{ url: Input<string>; secret: Input<Redacted.Redacted> }>;

/**
 * @hime5 holon.deploy.props.holon-props
 * @stability experimental
 */
export type HolonProps = Readonly<{
  name: string;
  domain: string;
  signIn: SignIn;
  wake?: Wake;
  database?: Database;
  location?: NonNullable<DatabaseProps["primaryLocationHint"]>;
  placement?: WorkerPlacement;
  cpuMs?: number;
  logpush?: boolean;
}>;
