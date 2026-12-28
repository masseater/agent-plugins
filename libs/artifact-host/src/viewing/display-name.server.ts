import { Array as Arr, Effect, Option, Record, String as Str, pipe } from "effect";

import { apiTokens, query } from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";

/** @hime5 artifact-host.viewing.display-name.naming */
export type Naming = (actorId: string) => string;

/** @hime5 artifact-host.viewing.display-name.person */
const PERSON = "person:";

/** @hime5 artifact-host.viewing.display-name.token */
const TOKEN = "token:";

/** @hime5 artifact-host.viewing.display-name.unnamed */
const UNNAMED = "AI";

const namedBy =
  (tokens: Readonly<Record<string, string>>): Naming =>
  (actorId) => {
    if (pipe(actorId, Str.startsWith(PERSON))) {
      return pipe(actorId, Str.slice(PERSON.length));
    }
    const id = pipe(actorId, Str.slice(TOKEN.length));
    return pipe(
      tokens,
      Record.get(id),
      Option.getOrElse(() => UNNAMED),
    );
  };

const namingFrom = (rows: readonly Readonly<{ id: string; name: string }>[]): Naming =>
  pipe(
    rows,
    Arr.map(({ id, name }) => [id, name] as const),
    Record.fromEntries,
    namedBy,
  );

/** @hime5 artifact-host.viewing.display-name.naming-now */
export const namingNow: Effect.Effect<Naming, never, Database> = query((db) =>
  db.select({ id: apiTokens.id, name: apiTokens.name }).from(apiTokens),
).pipe(Effect.map(namingFrom));
