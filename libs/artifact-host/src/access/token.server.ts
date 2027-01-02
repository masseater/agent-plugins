import { eq } from "drizzle-orm";
import { Effect } from "effect";

import type { TokenScope } from "#/contract/index.ts";
import { newId, newToken, signatureOf } from "#/host/index.server.ts";
import type { Host } from "#/host/index.server.ts";
import { apiTokens, nowIso, query } from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";

/** @hime5 artifact-host.access.token.new-api-token */
type NewApiToken = Readonly<{ name: string; scope: typeof TokenScope.Type }>;

export const issueToken = Effect.fn(function* issueToken({
  name,
  scope,
}: NewApiToken): Effect.fn.Return<Readonly<{ id: string; token: string }>, never, Database | Host> {
  const id = yield* newId;
  const token = yield* newToken;
  const hash = yield* signatureOf(token);
  const createdAt = yield* nowIso;
  yield* query((db) => db.insert(apiTokens).values({ id, name, scope, hash, createdAt }));
  return { id, token };
});

export const revokeToken = Effect.fn(function* revokeToken(
  id: string,
): Effect.fn.Return<void, never, Database> {
  const revokedAt = yield* nowIso;
  yield* query((db) => db.update(apiTokens).set({ revokedAt }).where(eq(apiTokens.id, id)));
});
