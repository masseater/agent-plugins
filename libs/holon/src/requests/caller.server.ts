import { asc, eq } from "drizzle-orm";
import { Array as Arr, Effect, Struct, pipe } from "effect";

import { memberRoles, members, query, roles } from "#/store/index.server.ts";
import type { Database, Role } from "#/store/index.server.ts";

import { refused } from "./refused.ts";
import { TOOLS_OF_KIND } from "./tool-names.ts";

/** @hime5 holon.requests.caller.caller */
export type Caller = Readonly<{ name: string; roles: readonly string[] }>;

export const listed = (names: readonly string[]): string =>
  pipe(names, Arr.match({ onEmpty: () => "none", onNonEmpty: Arr.join(", ") }));

/** @hime5 holon.requests.caller.member-names */
export const memberNames = query((db) =>
  db
    .select({ name: members.name })
    .from(members)
    .orderBy(asc(members.createdAt), asc(members.name)),
).pipe(Effect.map((rows) => pipe(rows, Arr.map(Struct.get("name")))));

const rolesOf = (name: string): Effect.Effect<readonly Role[], never, Database> =>
  query((db) =>
    db
      .select({
        name: roles.name,
        kind: roles.kind,
        takes: roles.takes,
        isDefault: roles.isDefault,
      })
      .from(memberRoles)
      .innerJoin(roles, eq(roles.name, memberRoles.role))
      .where(eq(memberRoles.member, name))
      .orderBy(asc(roles.name)),
  );

const unknownMember = Effect.fn(function* unknownMember(name: string) {
  const names = yield* memberNames;
  return yield* refused(
    `No member is named "${name}". Registered members: ${listed(names)}. Pass one of them as "as".`,
  );
});

export const callerOf = Effect.fn(function* callerOf(name: string, kind: Role["kind"]) {
  const held = yield* rolesOf(name);
  if (Arr.isReadonlyArrayEmpty(held)) {
    return yield* unknownMember(name);
  }
  const matching = pipe(
    held,
    Arr.filter((role) => role.kind === kind),
    Arr.map(Struct.get("name")),
  );
  if (Arr.isReadonlyArrayEmpty(matching)) {
    const names = pipe(held, Arr.map(Struct.get("name")), listed);
    const tools = pipe(
      held,
      Arr.flatMap((role) => TOOLS_OF_KIND[role.kind]),
      Arr.dedupe,
      listed,
    );
    return yield* refused(
      `"${name}" has no ${kind} role, so it cannot use this tool. Its roles: ${names}. Tools it can use: ${tools}.`,
    );
  }
  return { name, roles: matching } satisfies Caller;
});
