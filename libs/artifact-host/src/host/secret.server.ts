import { Effect } from "effect";
import { Base64Url } from "effect/encoding";

import { Host } from "./host.server.ts";

/** @hime5 artifact-host.host.secret.token-bytes */
const TOKEN_BYTES = 24;

/** @hime5 artifact-host.host.secret.id-bytes */
const ID_BYTES = 10;

const bytesOf = (text: string): Uint8Array => new TextEncoder().encode(text);

export const sameText = (left: string, right: string): Effect.Effect<boolean, never, Host> =>
  Host.pipe(Effect.map(({ primitives }) => primitives.sameBytes(bytesOf(left), bytesOf(right))));

export const signatureOf = (text: string): Effect.Effect<string, never, Host> =>
  Host.pipe(
    Effect.flatMap(({ primitives, settings: { signingKey } }) =>
      primitives.hmac(bytesOf(signingKey), bytesOf(text)),
    ),
    Effect.map(Base64Url.encode),
  );

const randomHex = (bytes: number): Effect.Effect<string, never, Host> =>
  Host.pipe(Effect.flatMap(({ primitives }) => primitives.randomHex(bytes)));

/** @hime5 artifact-host.host.secret.new-token */
export const newToken: Effect.Effect<string, never, Host> = randomHex(TOKEN_BYTES).pipe(
  Effect.map((hex) => `ah_${hex}`),
);

/** @hime5 artifact-host.host.secret.new-id */
export const newId: Effect.Effect<string, never, Host> = randomHex(ID_BYTES);
