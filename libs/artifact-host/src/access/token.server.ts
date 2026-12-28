import { desc, eq, isNull } from "drizzle-orm";
import { Effect } from "effect";

import type { TokenScope } from "#/contract/index.ts";
import { newId, newToken, signatureOf } from "#/host/index.server.ts";
import type { Host } from "#/host/index.server.ts";
import { apiTokens, nowIso, query } from "#/store/index.server.ts";
import type { ApiToken, Database } from "#/store/index.server.ts";

/** @hime5 artifact-host.access.token.new-api-token */
type NewApiToken = Readonly<{ name: string; scope: typeof TokenScope.Type }>;

/** @hime5 artifact-host.access.token.listed-token */
export type ListedToken = Omit<ApiToken, "hash" | "revokedAt">;

export const issueToken = ({
  name,
  scope,
}: NewApiToken): Effect.Effect<Readonly<{ id: string; token: string }>, never, Database | Host> =>
  Effect.gen(function* issue() {
    const id = yield* newId;
    const token = yield* newToken;
    const hash = yield* signatureOf(token);
    const createdAt = yield* nowIso;
    yield* query((db) => db.insert(apiTokens).values({ id, name, scope, hash, createdAt }));
    return { id, token };
  });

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

export const revokeToken = (id: string): Effect.Effect<void, never, Database> =>
  Effect.gen(function* revoke() {
    const revokedAt = yield* nowIso;
    yield* query((db) => db.update(apiTokens).set({ revokedAt }).where(eq(apiTokens.id, id)));
  });
