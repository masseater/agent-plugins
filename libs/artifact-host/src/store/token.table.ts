import { sqliteTable, text } from "drizzle-orm/sqlite-core";

import { TokenScope } from "#/contract/index.ts";

/** @hime5 artifact-host.store.token.api-tokens */
export const apiTokens = sqliteTable("api_tokens", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  scope: text("scope", { enum: TokenScope.literals }).notNull(),
  hash: text("hash").notNull().unique(),
  createdAt: text("created_at").notNull(),
  revokedAt: text("revoked_at"),
});

export type ApiToken = typeof apiTokens.$inferSelect;
