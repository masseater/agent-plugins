import { Clock, Duration, Effect, Result, Schema, String as Str, pipe } from "effect";
import { Base64Url } from "effect/encoding";

import { refused } from "./host-error.ts";
import type { HostError } from "./host-error.ts";
import type { Host } from "./host.server.ts";
import { sameText, signatureOf } from "./secret.server.ts";

/** @hime5 artifact-host.host.sealed.envelope */
const Envelope = Schema.fromJsonString(
  Schema.Struct({ use: Schema.String, expiresAt: Schema.Finite, content: Schema.Unknown }),
);

/** @hime5 artifact-host.host.sealed.sealing */
type Sealing<Content> = Readonly<{
  seal: (content: Content, ttl: Duration.Duration) => Effect.Effect<string, never, Host>;
  sealUntil: (content: Content, expiresAt: number) => Effect.Effect<string, never, Host>;
  unseal: (text: string) => Effect.Effect<Content, HostError, Host>;
}>;

/** @hime5 artifact-host.host.sealed.invalid */
const invalid = refused("The signature is not valid.");

/** @hime5 artifact-host.host.sealed.expired */
export const expired = refused("The signature has expired.");

const readEnvelope = (text: string): Effect.Effect<typeof Envelope.Type, HostError, Host> =>
  Effect.gen(function* read() {
    const [body, signature = ""] = pipe(text, Str.split("."));
    const right = yield* signatureOf(body).pipe(
      Effect.flatMap((made) => sameText(made, signature)),
    );
    const json = Base64Url.decodeString(body);
    if (!right || Result.isFailure(json)) {
      return yield* invalid;
    }
    return yield* Schema.decodeEffect(Envelope)(json.success).pipe(Effect.mapError(() => invalid));
  });

export const sealing = <Content, Encoded>(
  use: string,
  content: Schema.Codec<Content, Encoded>,
): Sealing<Content> => {
  const sealUntil: Sealing<Content>["sealUntil"] = (value, expiresAt) =>
    Effect.gen(function* seal() {
      const encoded = yield* Schema.encodeEffect(content)(value);
      const json = yield* Schema.encodeEffect(Envelope)({ use, expiresAt, content: encoded });
      const body = Base64Url.encode(json);
      const signature = yield* signatureOf(body);
      return `${body}.${signature}`;
    }).pipe(Effect.orDie);
  return {
    sealUntil,
    seal: (value, ttl) =>
      Clock.currentTimeMillis.pipe(
        Effect.flatMap((now) => sealUntil(value, now + Duration.toMillis(ttl))),
      ),
    unseal: (text) =>
      Effect.gen(function* unseal() {
        const envelope = yield* readEnvelope(text);
        if (envelope.use !== use) {
          return yield* invalid;
        }
        const now = yield* Clock.currentTimeMillis;
        if (envelope.expiresAt < now) {
          return yield* expired;
        }
        return yield* Schema.decodeUnknownEffect(content)(envelope.content).pipe(
          Effect.mapError(() => invalid),
        );
      }),
  };
};
