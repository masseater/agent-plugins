import { eq, or } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import {
  check,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";
import { Option } from "effect";

import { RoleKind } from "#/contract/index.ts";

/** @hime5 holon.store.member.unread */
const UNREAD = 0;

/** @hime5 holon.store.member.members */
export const members = sqliteTable("members", {
  name: text("name").primaryKey(),
  repliesSeq: integer("replies_seq").notNull().default(UNREAD),
  requestsSeq: integer("requests_seq").notNull().default(UNREAD),
  createdAt: integer("created_at").notNull(),
});

const isWorkerIfDefault = ({
  isDefault,
  kind,
}: Readonly<{ isDefault: SQLiteColumn; kind: SQLiteColumn }>): SQL => {
  const rule = Option.fromUndefinedOr(or(eq(isDefault, false), eq(kind, "worker")));
  return Option.getOrThrow(rule).inlineParams();
};

/** @hime5 holon.store.member.roles */
export const roles = sqliteTable(
  "roles",
  {
    name: text("name").primaryKey(),
    kind: text("kind", { enum: RoleKind.literals }).notNull(),
    takes: text("takes").notNull(),
    isDefault: integer("is_default", { mode: "boolean" }).notNull().default(false),
  },
  (table) => [
    uniqueIndex("roles_default_idx")
      .on(table.isDefault)
      .where(eq(table.isDefault, true).inlineParams()),
    check("roles_default_worker", isWorkerIfDefault(table)),
  ],
);

/** @hime5 holon.store.member.member-roles */
export const memberRoles = sqliteTable(
  "member_roles",
  {
    member: text("member")
      .notNull()
      .references(() => members.name),
    role: text("role")
      .notNull()
      .references(() => roles.name),
  },
  (table) => [
    primaryKey({ columns: [table.member, table.role] }),
    index("member_roles_role_idx").on(table.role),
  ],
);

export type Role = typeof roles.$inferSelect;
