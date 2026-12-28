import { and, count, eq } from "drizzle-orm";
import { Array as Arr, Effect, Option, Struct, pipe } from "effect";

import type { ListRolesOutput } from "#/contract/index.ts";
import { isOpen, query, requests } from "#/store/index.server.ts";

import { workerRoles } from "./destination.server.ts";

/** @hime5 holon.requests.list-roles.nothing-queued */
const NOTHING_QUEUED = 0;

/** @hime5 holon.requests.list-roles.list-roles */
export const listRoles = Effect.gen(function* list() {
  const found = yield* workerRoles;
  const waiting = yield* query((db) =>
    db
      .select({ role: requests.role, queued: count() })
      .from(requests)
      .where(and(eq(requests.state, "queued"), isOpen))
      .groupBy(requests.role),
  );
  const queuedFor = (name: string): number =>
    pipe(
      waiting,
      Arr.findFirst(({ role }) => role === name),
      Option.match({ onNone: () => NOTHING_QUEUED, onSome: Struct.get("queued") }),
    );
  return {
    roles: pipe(
      found,
      Arr.map(({ name, takes, members, isDefault }) => ({
        name,
        takes,
        members,
        isDefault,
        queued: queuedFor(name),
      })),
    ),
  } satisfies typeof ListRolesOutput.Type;
});
