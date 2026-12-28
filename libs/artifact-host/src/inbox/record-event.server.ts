import { Effect } from "effect";

import type { InboxEventPayload } from "#/contract/index.ts";
import type { Host } from "#/host/index.server.ts";
import { inboxEvents, nowIso, query } from "#/store/index.server.ts";
import type { Artifact, Database } from "#/store/index.server.ts";

import { announce } from "./webhook.server.ts";

/** @hime5 artifact-host.inbox.record-event.new-event */
export type NewEvent = Readonly<{
  artifact: Pick<Artifact, "id" | "slug">;
  actorId: string;
  blocking: boolean;
  payload: typeof InboxEventPayload.Type;
}>;

export const recordEvent = ({
  artifact,
  actorId,
  blocking,
  payload,
}: NewEvent): Effect.Effect<void, never, Database | Host> =>
  Effect.gen(function* record() {
    const createdAt = yield* nowIso;
    const event = { actorId, blocking, payload, createdAt };
    const rows = yield* query((db) =>
      db
        .insert(inboxEvents)
        .values({ ...event, artifactId: artifact.id })
        .returning({ seq: inboxEvents.seq }),
    );
    yield* Effect.forEach(
      rows,
      ({ seq }) => announce(artifact.id, { ...event, seq, artifactSlug: artifact.slug }),
      { concurrency: 1, discard: true },
    );
  });
