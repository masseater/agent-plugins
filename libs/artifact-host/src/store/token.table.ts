import { sqliteTable, text } from "drizzle-orm/sqlite-core";

/** @hime5 artifact-host.store.token.token-scopes */
const TOKEN_SCOPES = ["owner", "agent", "readonly"] as const;

/** @hime5 artifact-host.store.token.api-tokens */
export const apiTokens = sqliteTable("api_tokens", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  scope: text("scope", { enum: TOKEN_SCOPES }).notNull(),
  hash: text("hash").notNull().unique(),
  createdAt: text("created_at").notNull(),
  revokedAt: text("revoked_at"),
});

export type ApiToken = typeof apiTokens.$inferSelect;
