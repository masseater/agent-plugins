import type { Artifacts } from "@cloudflare/workers-types";
import { Context, Effect } from "effect";
import type { Option } from "effect";
import type { JWTVerifyGetKey } from "jose";

import type { HostError } from "./host-error.ts";
import type { Screen } from "./screen.server.ts";

/** @hime5 artifact-host.host.host.access-gate */
export type AccessGate = Readonly<{
  issuer: string;
  audience: string;
  keys: JWTVerifyGetKey;
}>;

/** @hime5 artifact-host.host.host.webhook-target */
export type WebhookTarget = Readonly<{ url: string; secret: string }>;

/** @hime5 artifact-host.host.host.host-settings */
export type HostSettings = Readonly<{
  appUrl: string;
  contentDomain: Option.Option<string>;
  owners: readonly string[];
  access: Option.Option<AccessGate>;
  agentAccess: Option.Option<AccessGate>;
  signingKey: string;
  ownerToken: string;
  webhook: Option.Option<WebhookTarget>;
}>;

/** @hime5 artifact-host.host.host.primitives */
export type Primitives = Readonly<{
  sha1: (content: Uint8Array) => Effect.Effect<Uint8Array>;
  hmac: (secret: Uint8Array, content: Uint8Array) => Effect.Effect<Uint8Array>;
  sameBytes: (left: Uint8Array, right: Uint8Array) => boolean;
  randomHex: (bytes: number) => Effect.Effect<string>;
}>;

/** @hime5 artifact-host.host.host.blob-store */
export type BlobStore = Readonly<{
  get: (key: string) => Promise<Readonly<{ arrayBuffer: () => Promise<ArrayBuffer> }> | null>;
  put: (key: string, body: ArrayBuffer) => Promise<unknown>;
}>;

/** @hime5 artifact-host.host.host.host-shape */
export type HostShape = Readonly<{
  primitives: Primitives;
  send: (request: Request) => Effect.Effect<Response, HostError>;
  screen: Screen;
  settings: HostSettings;
  repositories: Artifacts;
  blobs: BlobStore;
  background: (work: Effect.Effect<void>) => Effect.Effect<void>;
}>;

export class Host extends Context.Service<Host, HostShape>()(
  "@r_masseater/artifact-host/host/host.server/Host",
) {}

export const settings: Effect.Effect<HostSettings, never, Host> = Host.pipe(
  Effect.map((host) => host.settings),
);
