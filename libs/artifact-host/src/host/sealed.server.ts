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

type Sealing<Content> = Readonly<{
  seal: (content: Content, ttl: Duration.Duration) => Effect.Effect<string, never, Host>;
  sealUntil: (content: Content, expiresAt: number) => Effect.Effect<string, never, Host>;
  unseal: (text: string) => Effect.Effect<Content, HostError, Host>;
}>;

/** @hime5 artifact-host.host.sealed.invalid */
const invalid = refused("The signature is not valid.");

/** @hime5 artifact-host.host.sealed.expired */
export const expired = refused("The signature has expired.");

const readEnvelope = Effect.fn(function* readEnvelope(
  text: string,
): Effect.fn.Return<typeof Envelope.Type, HostError, Host> {
  const [body, signature = ""] = pipe(text, Str.split("."));
  const right = yield* signatureOf(body).pipe(Effect.flatMap((made) => sameText(made, signature)));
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
  const sealUntil: Sealing<Content>["sealUntil"] = Effect.fn(function* sealUntil(value, expiresAt) {
    const encoded = yield* Schema.encodeEffect(content)(value);
    const json = yield* Schema.encodeEffect(Envelope)({ use, expiresAt, content: encoded });
    const body = Base64Url.encode(json);
    const signature = yield* signatureOf(body);
    return `${body}.${signature}`;
  }, Effect.orDie);
  return {
    sealUntil,
    seal: (value, ttl) =>
      Clock.currentTimeMillis.pipe(
        Effect.flatMap((now) => sealUntil(value, now + Duration.toMillis(ttl))),
      ),
    unseal: Effect.fn(function* unseal(text) {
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
