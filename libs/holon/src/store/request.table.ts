import { isNull, notInArray } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

import { Finished } from "#/contract/index.ts";
import type { EntryKind, State } from "#/contract/index.ts";

import { members, roles } from "./member.table.ts";

/** @hime5 holon.store.request.untaken */
const UNTAKEN = 0;

/** @hime5 holon.store.request.requests */
export const requests = sqliteTable(
  "requests",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    director: text("director")
      .notNull()
      .references(() => members.name),
    directorUrl: text("director_url"),
    project: text("project"),
    verifiedSender: text("verified_sender").notNull(),
    client: text("client"),
    key: text("key"),
    text: text("text").notNull(),
    role: text("role")
      .notNull()
      .references(() => roles.name),
    member: text("member").references(() => members.name),
    state: text("state").$type<typeof State.Type>().notNull(),
    attempt: integer("attempt").notNull().default(UNTAKEN),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    uniqueIndex("requests_key_idx").on(table.director, table.key),
    index("requests_open_idx")
      .on(table.role, table.state)
      .where(notInArray(table.state, [...Finished.literals]).inlineParams()),
    index("requests_director_idx").on(table.director),
  ],
);

/** @hime5 holon.store.request.attempts */
export const attempts = sqliteTable(
  "attempts",
  {
    requestId: integer("request_id")
      .notNull()
      .references(() => requests.id),
    number: integer("number").notNull(),
    member: text("member")
      .notNull()
      .references(() => members.name),
    url: text("url"),
    takenAt: integer("taken_at").notNull(),
    reportedAt: integer("reported_at").notNull(),
    endedAt: integer("ended_at"),
  },
  (table) => [
    primaryKey({ columns: [table.requestId, table.number] }),
    uniqueIndex("attempts_open_idx").on(table.requestId).where(isNull(table.endedAt)),
  ],
);

/** @hime5 holon.store.request.entries */
export const entries = sqliteTable(
  "entries",
  {
    seq: integer("seq").primaryKey({ autoIncrement: true }),
    requestId: integer("request_id")
      .notNull()
      .references(() => requests.id),
    number: integer("number").notNull(),
    kind: text("kind").$type<typeof EntryKind.Type>().notNull(),
    author: text("author")
      .notNull()
      .references(() => members.name),
    text: text("text").notNull(),
    at: integer("at").notNull(),
  },
  (table) => [uniqueIndex("entries_number_idx").on(table.requestId, table.number)],
);

/** @hime5 holon.store.request.outputs */
export const outputs = sqliteTable(
  "outputs",
  {
    requestId: integer("request_id")
      .notNull()
      .references(() => requests.id),
    url: text("url").notNull(),
    attempt: integer("attempt").notNull(),
    at: integer("at").notNull(),
  },
  (table) => [primaryKey({ columns: [table.requestId, table.url] })],
);

export type RequestRow = typeof requests.$inferSelect;

export type AttemptRow = typeof attempts.$inferSelect;

export type EntryRow = typeof entries.$inferSelect;

/** @hime5 holon.store.request.is-open */
export const isOpen = notInArray(requests.state, [...Finished.literals]).inlineParams();
