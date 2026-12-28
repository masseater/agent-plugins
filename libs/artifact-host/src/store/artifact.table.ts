import { searchKeyColumns } from "@r_masseater/tarnivel/column";
import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/** @hime5 artifact-host.store.artifact.visibilities */
const VISIBILITIES = ["private", "allowlist", "unlisted"] as const;

/** @hime5 artifact-host.store.artifact.csp-modes */
const CSP_MODES = ["strict", "landing", "custom"] as const;

/** @hime5 artifact-host.store.artifact.state-write-policies */
const STATE_WRITE_POLICIES = ["viewers", "owner"] as const;

/** @hime5 artifact-host.store.artifact.revision-kinds */
const REVISION_KINDS = ["git", "blob"] as const;

/** @hime5 artifact-host.store.artifact.artifacts */
export const artifacts = sqliteTable(
  "artifacts",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    project: text("project"),
    ...searchKeyColumns(),
    visibility: text("visibility", { enum: VISIBILITIES }).notNull().default("private"),
    allowedEmails: text("allowed_emails", { mode: "json" })
      .$type<readonly string[]>()
      .notNull()
      .default([]),
    stateWritePolicy: text("state_write_policy", { enum: STATE_WRITE_POLICIES })
      .notNull()
      .default("viewers"),
    cspMode: text("csp_mode", { enum: CSP_MODES }).notNull().default("strict"),
    allowedOrigins: text("allowed_origins", { mode: "json" })
      .$type<readonly string[]>()
      .notNull()
      .default([]),
    headRevision: integer("head_revision").notNull(),
    pinnedRevision: integer("pinned_revision"),
    createdBy: text("created_by").notNull(),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
    deletedAt: text("deleted_at"),
  },
  (table) => [
    index("artifacts_updated_idx").on(table.updatedAt),
    index("artifacts_project_idx").on(table.project, table.updatedAt),
  ],
);

/** @hime5 artifact-host.store.artifact.artifact-revisions */
export const artifactRevisions = sqliteTable(
  "artifact_revisions",
  {
    artifactId: text("artifact_id").notNull(),
    number: integer("number").notNull(),
    kind: text("kind", { enum: REVISION_KINDS }).notNull(),
    hash: text("hash").notNull(),
    entryPath: text("entry_path").notNull(),
    contentType: text("content_type").notNull(),
    summary: text("summary").notNull().default(""),
    actorId: text("actor_id").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.artifactId, table.number] }),
    uniqueIndex("artifact_revisions_hash_idx").on(table.artifactId, table.hash),
  ],
);

/** @hime5 artifact-host.store.artifact.artifact-states */
export const artifactStates = sqliteTable(
  "artifact_states",
  {
    artifactId: text("artifact_id").notNull(),
    key: text("key").notNull(),
    value: text("value").notNull(),
    updatedBy: text("updated_by").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [primaryKey({ columns: [table.artifactId, table.key] })],
);

export type Artifact = typeof artifacts.$inferSelect;

export type ArtifactRevision = typeof artifactRevisions.$inferSelect;
