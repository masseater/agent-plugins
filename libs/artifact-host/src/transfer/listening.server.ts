import { Duration, Effect, Schema } from "effect";

import { enter } from "#/access/index.server.ts";
import type { Actor } from "#/access/index.server.ts";
import type { ListenInput } from "#/contract/index.ts";
import { sealing, settings } from "#/host/index.server.ts";
import type { Host, HostError } from "#/host/index.server.ts";
import { watch } from "#/inbox/index.server.ts";
import type { Database } from "#/store/index.server.ts";

import { expiryOf } from "./mint.server.ts";

/** @hime5 artifact-host.transfer.listening.days */
const DAYS = 30;

/** @hime5 artifact-host.transfer.listening.ttl */
const TTL = Duration.days(DAYS);

/** @hime5 artifact-host.transfer.listening.listening-pass */
export const listeningPass = sealing(
  "listen",
  Schema.Struct({ consumerId: Schema.NonEmptyString }),
);

/** @hime5 artifact-host.transfer.listening.listening */
type Listening = Readonly<{
  listening: Readonly<{ url: string; consumerId: string; key: string; expiresAt: string }>;
}>;

export const listen = (
  { slugs = [], ...subscription }: typeof ListenInput.Type,
  actor: Actor,
): Effect.Effect<Listening, HostError, Database | Host> =>
  Effect.gen(function* startListening() {
    const { consumerId } = subscription;
    yield* Effect.forEach(
      slugs,
      (slug) =>
        enter(slug, actor).pipe(Effect.flatMap(({ artifact }) => watch(artifact.id, subscription))),
      { concurrency: 1, discard: true },
    );
    const key = yield* listeningPass.seal({ consumerId }, TTL);
    const { appUrl } = yield* settings;
    const expiresAt = yield* expiryOf(TTL);
    return { listening: { url: appUrl, consumerId, key, expiresAt } };
  });
