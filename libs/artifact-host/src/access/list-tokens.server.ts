import { desc, isNull } from "drizzle-orm";
import type { Effect } from "effect";

import { apiTokens, query } from "#/store/index.server.ts";
import type { ApiToken, Database } from "#/store/index.server.ts";

export type ListedToken = Omit<ApiToken, "hash" | "revokedAt">;

/** @hime5 artifact-host.access.token.list-tokens */
export const listTokens: Effect.Effect<readonly ListedToken[], never, Database> = query((db) =>
  db
    .select({
      id: apiTokens.id,
      name: apiTokens.name,
      scope: apiTokens.scope,
      createdAt: apiTokens.createdAt,
    })
    .from(apiTokens)
    .where(isNull(apiTokens.revokedAt))
    .orderBy(desc(apiTokens.createdAt)),
);
