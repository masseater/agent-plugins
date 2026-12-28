import { searchKeyColumns } from "@r_masseater/tarnivel/column";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import type { FeedbackAnchor } from "#/contract/index.ts";

/** @hime5 artifact-host.store.feedback.author-kinds */
const AUTHOR_KINDS = ["person", "agent"] as const;

/** @hime5 artifact-host.store.feedback.feedback-statuses */
const FEEDBACK_STATUSES = ["open", "resolved"] as const;

/** @hime5 artifact-host.store.feedback.decision-kinds */
const DECISION_KINDS = ["ask", "review"] as const;

/** @hime5 artifact-host.store.feedback.feedback-items */
export const feedbackItems = sqliteTable(
  "feedback_items",
  {
    seq: integer("seq").primaryKey({ autoIncrement: true }),
    id: text("id").notNull().unique(),
    artifactId: text("artifact_id").notNull(),
    threadId: text("thread_id").notNull(),
    revision: integer("revision").notNull(),
    authorKind: text("author_kind", { enum: AUTHOR_KINDS }).notNull(),
    author: text("author").notNull(),
    body: text("body").notNull(),
    anchor: text("anchor", { mode: "json" }).$type<typeof FeedbackAnchor.Type>(),
    sentToAi: integer("sent_to_ai", { mode: "boolean" }).notNull(),
    injectionFlagged: integer("injection_flagged", { mode: "boolean" }).notNull(),
    status: text("status", { enum: FEEDBACK_STATUSES }).notNull().default("open"),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    index("feedback_items_artifact_idx").on(table.artifactId, table.seq),
    index("feedback_items_thread_idx").on(table.threadId),
  ],
);

/** @hime5 artifact-host.store.feedback.decisions */
export const decisions = sqliteTable(
  "decisions",
  {
    id: text("id").primaryKey(),
    artifactId: text("artifact_id").notNull(),
    revision: integer("revision").notNull(),
    revisionHash: text("revision_hash").notNull(),
    kind: text("kind", { enum: DECISION_KINDS }).notNull(),
    questionKey: text("question_key").notNull(),
    prompt: text("prompt").notNull(),
    chosenValue: text("chosen_value").notNull(),
    rationale: text("rationale").notNull().default(""),
    injectionFlagged: integer("injection_flagged", { mode: "boolean" }).notNull(),
    decidedBy: text("decided_by").notNull(),
    decidedAt: text("decided_at").notNull(),
    ...searchKeyColumns(),
  },
  (table) => [index("decisions_artifact_idx").on(table.artifactId, table.decidedAt)],
);

export type FeedbackItem = typeof feedbackItems.$inferSelect;

export type Decision = typeof decisions.$inferSelect;
