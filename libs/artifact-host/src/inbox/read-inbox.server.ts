import { and, asc, count, desc, eq, gt, isNull, lt, lte, ne } from "drizzle-orm";
import { Array as Arr, Effect, Option, Schema, Struct, pipe } from "effect";

import type {
  AckInboxInput,
  HandOverInput,
  PollInboxInput,
  PollInboxOutput,
} from "#/contract/index.ts";
import {
  artifacts,
  atomically,
  inboxEvents,
  inboxWatchers,
  nowIso,
  query,
} from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";

/** @hime5 artifact-host.inbox.read-inbox.default-limit */
const DEFAULT_LIMIT = 20;

/** @hime5 artifact-host.inbox.read-inbox.limit */
const LIMIT = 100;

/** @hime5 artifact-host.inbox.read-inbox.one-row */
const ONE_ROW = 1;

/** @hime5 artifact-host.inbox.read-inbox.nothing-read */
const NOTHING_READ = 0;

/** @hime5 artifact-host.inbox.read-inbox.subscription */
export type Subscription = Readonly<{
  consumerId?: string | undefined;
  notify?: string | undefined;
}>;

type Watcher = typeof inboxWatchers.$inferSelect;

/** @hime5 artifact-host.inbox.read-inbox.seq-row */
const SeqRow = Schema.Struct({ seq: Schema.Finite });

/** @hime5 artifact-host.inbox.read-inbox.unread */
const unread = and(
  eq(inboxEvents.artifactId, inboxWatchers.artifactId),
  gt(inboxEvents.seq, inboxWatchers.ackedSeq),
  ne(inboxEvents.actorId, inboxWatchers.consumerId),
);

/** @hime5 artifact-host.inbox.read-inbox.watcher-key */
const watcherKey = [inboxWatchers.consumerId, inboxWatchers.artifactId];

const seqOf = (rows: readonly Readonly<{ seq: number }>[]): number =>
  pipe(Arr.last(rows), Option.match({ onNone: () => NOTHING_READ, onSome: ({ seq }) => seq }));

/** @hime5 artifact-host.inbox.read-inbox.last-seq */
const lastSeq = query((db) =>
  db
    .select({ seq: inboxEvents.seq })
    .from(inboxEvents)
    .orderBy(desc(inboxEvents.seq))
    .limit(ONE_ROW),
).pipe(Effect.map(seqOf));

const saveWatcher = (watcher: Watcher): Effect.Effect<void, never, Database> => {
  const { notify } = watcher;
  return query((db) => {
    const insert = db.insert(inboxWatchers).values(watcher);
    if (notify === null) {
      return insert.onConflictDoNothing();
    }
    return insert.onConflictDoUpdate({ target: watcherKey, set: { notify } });
  });
};

export const watch = (
  artifactId: string,
  { consumerId, notify }: Subscription,
): Effect.Effect<void, never, Database> =>
  Option.match(Option.fromNullishOr(consumerId), {
    onNone: () => Effect.void,
    onSome: (consumer) =>
      Effect.gen(function* startWatching() {
        const ackedSeq = yield* lastSeq;
        const createdAt = yield* nowIso;
        yield* saveWatcher({
          consumerId: consumer,
          artifactId,
          notify: Option.getOrNull(Option.fromNullishOr(notify)),
          ackedSeq,
          createdAt,
        });
      }),
  });

export const unwatch = (
  artifactId: string,
  consumerId: string,
): Effect.Effect<void, never, Database> =>
  query((db) =>
    db
      .delete(inboxWatchers)
      .where(
        and(eq(inboxWatchers.artifactId, artifactId), eq(inboxWatchers.consumerId, consumerId)),
      ),
  );

export const pollInbox = Effect.fn(function* pollInbox({
  consumerId,
  limit = DEFAULT_LIMIT,
}: typeof PollInboxInput.Type) {
  const size = Math.min(limit, LIMIT);
  const rows = yield* query((db) =>
    db
      .select({
        seq: inboxEvents.seq,
        artifactSlug: artifacts.slug,
        actorId: inboxEvents.actorId,
        createdAt: inboxEvents.createdAt,
        blocking: inboxEvents.blocking,
        payload: inboxEvents.payload,
      })
      .from(inboxWatchers)
      .innerJoin(inboxEvents, unread)
      .innerJoin(artifacts, eq(artifacts.id, inboxEvents.artifactId))
      .where(and(eq(inboxWatchers.consumerId, consumerId), isNull(artifacts.deletedAt)))
      .orderBy(asc(inboxEvents.seq))
      .limit(size + ONE_ROW),
  );
  const events = pipe(rows, Arr.take(size));
  return {
    latestSeq: seqOf(events),
    hasMore: rows.length > size,
    events,
  } satisfies typeof PollInboxOutput.Type;
});

export const ackInbox = Effect.fn(function* ackInbox({
  consumerId,
  throughSeq,
}: typeof AckInboxInput.Type) {
  const newest = yield* lastSeq;
  const ackedSeq = Math.min(throughSeq, newest);
  const [claimed] = yield* atomically((db) => [
    db
      .select({ seq: inboxEvents.seq })
      .from(inboxWatchers)
      .innerJoin(inboxEvents, unread)
      .where(and(eq(inboxWatchers.consumerId, consumerId), lte(inboxEvents.seq, ackedSeq)))
      .orderBy(asc(inboxEvents.seq)),
    db
      .update(inboxWatchers)
      .set({ ackedSeq })
      .where(and(eq(inboxWatchers.consumerId, consumerId), lt(inboxWatchers.ackedSeq, ackedSeq))),
  ]);
  const rows = yield* Schema.decodeUnknownEffect(Schema.Array(SeqRow))(claimed);
  return { claimedSeqs: pipe(rows, Arr.map(Struct.get("seq"))) };
}, Effect.orDie);

export const unreadConsumers = Effect.fn(function* unreadConsumers(notify: string) {
  const consumers = yield* query((db) =>
    db
      .select({ consumerId: inboxWatchers.consumerId, unreadCount: count() })
      .from(inboxWatchers)
      .innerJoin(inboxEvents, unread)
      .innerJoin(artifacts, eq(artifacts.id, inboxEvents.artifactId))
      .where(and(eq(inboxWatchers.notify, notify), isNull(artifacts.deletedAt)))
      .groupBy(inboxWatchers.consumerId)
      .orderBy(asc(inboxWatchers.consumerId)),
  );
  return { consumers };
});

const watchersOf = (consumerId: string): Effect.Effect<readonly Watcher[], never, Database> =>
  query((db) => db.select().from(inboxWatchers).where(eq(inboxWatchers.consumerId, consumerId)));

const mergedWith =
  (receiving: readonly Watcher[], consumerId: string) =>
  (moving: Watcher): Watcher =>
    pipe(
      receiving,
      Arr.findFirst(({ artifactId }) => artifactId === moving.artifactId),
      Option.match({
        onNone: () => ({ ...moving, consumerId }),
        onSome: ({ ackedSeq }) => ({
          ...moving,
          consumerId,
          ackedSeq: Math.min(ackedSeq, moving.ackedSeq),
        }),
      }),
    );

export const handOver = Effect.fn(function* handOver({
  fromConsumerId,
  toConsumerId,
  notify,
}: typeof HandOverInput.Type) {
  if (fromConsumerId === toConsumerId) {
    return { movedSubscriptions: NOTHING_READ };
  }
  const watching = yield* watchersOf(fromConsumerId);
  const receiving = yield* watchersOf(toConsumerId);
  const moved = pipe(
    watching,
    Arr.filter((watcher) => watcher.notify === notify),
    Arr.map(mergedWith(receiving, toConsumerId)),
  );
  yield* atomically((db) => [
    db
      .delete(inboxWatchers)
      .where(and(eq(inboxWatchers.consumerId, fromConsumerId), eq(inboxWatchers.notify, notify))),
    ...pipe(
      moved,
      Arr.map((watcher) =>
        db
          .insert(inboxWatchers)
          .values(watcher)
          .onConflictDoUpdate({ target: watcherKey, set: { ackedSeq: watcher.ackedSeq, notify } }),
      ),
    ),
  ]);
  return { movedSubscriptions: moved.length };
}, Effect.orDie);
