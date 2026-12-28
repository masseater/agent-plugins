import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

import type { InboxEventPayload } from "#/contract/index.ts";

/** @hime5 artifact-host.store.inbox.inbox-events */
export const inboxEvents = sqliteTable(
  "inbox_events",
  {
    seq: integer("seq").primaryKey({ autoIncrement: true }),
    artifactId: text("artifact_id").notNull(),
    actorId: text("actor_id").notNull(),
    blocking: integer("blocking", { mode: "boolean" }).notNull(),
    payload: text("payload", { mode: "json" }).$type<typeof InboxEventPayload.Type>().notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => [index("inbox_events_artifact_idx").on(table.artifactId, table.seq)],
);

/** @hime5 artifact-host.store.inbox.inbox-watchers */
export const inboxWatchers = sqliteTable(
  "inbox_watchers",
  {
    consumerId: text("consumer_id").notNull(),
    artifactId: text("artifact_id").notNull(),
    notify: text("notify"),
    ackedSeq: integer("acked_seq").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.consumerId, table.artifactId] }),
    index("inbox_watchers_artifact_idx").on(table.artifactId),
    index("inbox_watchers_notify_idx").on(table.notify),
  ],
);

/** @hime5 artifact-host.store.inbox.stopped-webhooks */
export const stoppedWebhooks = sqliteTable("stopped_webhooks", {
  url: text("url").primaryKey(),
  stoppedAt: text("stopped_at").notNull(),
});
