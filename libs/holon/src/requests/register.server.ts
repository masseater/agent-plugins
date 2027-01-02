import { and, eq, ne } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { Array as Arr, Effect, Option, Struct, pipe } from "effect";

import { ROLE_KIND } from "#/contract/index.ts";
import type {
  SaveMemberInput,
  SaveMemberOutput,
  SaveRoleInput,
  SaveRoleOutput,
} from "#/contract/index.ts";
import { Database, memberRoles, members, now, query, roles } from "#/store/index.server.ts";

import { listed } from "./caller.server.ts";
import { refused } from "./refused.ts";

const othersLike = (name: string, chosen: boolean): readonly SQL[] => [
  eq(roles.isDefault, chosen),
  ne(roles.name, name),
];

export const saveRole = Effect.fn(function* saveRole({
  name,
  kind,
  takes,
  isDefault,
}: typeof SaveRoleInput.Type) {
  const saved = yield* query((db) => db.select().from(roles).where(eq(roles.name, name))).pipe(
    Effect.map(Arr.head),
  );
  if (Option.exists(saved, (role) => role.kind !== kind)) {
    return yield* refused(
      `The role "${name}" keeps the kind it was saved with. Save a role with another name.`,
    );
  }
  if (kind === ROLE_KIND.director && isDefault === true) {
    return yield* refused("Only a worker role can be the default one.");
  }
  const chosen = isDefault ?? Option.exists(saved, Struct.get("isDefault"));
  const { db, atomically } = yield* Database;
  const others = and(...othersLike(name, chosen));
  yield* atomically([
    db.update(roles).set({ isDefault: false }).where(others),
    db
      .insert(roles)
      .values({ name, kind, takes, isDefault: chosen })
      .onConflictDoUpdate({ target: roles.name, set: { takes, isDefault: chosen } }),
  ]).pipe(Effect.orDie);
  return { name } satisfies typeof SaveRoleOutput.Type;
});

const rowsOf = (member: string, given: readonly string[]): (typeof memberRoles.$inferInsert)[] =>
  pipe(
    given,
    Arr.map((role) => ({ member, role })),
  );

export const saveMember = Effect.fn(function* saveMember({
  name,
  roles: wanted,
}: typeof SaveMemberInput.Type) {
  const saved = yield* query((db) => db.select({ name: roles.name }).from(roles));
  const known = pipe(saved, Arr.map(Struct.get("name")));
  const given = pipe(wanted, Arr.dedupe);
  const unknown = pipe(given, Arr.difference(known));
  if (Arr.isReadonlyArrayNonEmpty(unknown)) {
    return yield* refused(
      `No role is named ${listed(unknown)}. Registered roles: ${listed(known)}. Save the role first with save_role.`,
    );
  }
  const createdAt = yield* now;
  const { db, atomically } = yield* Database;
  yield* atomically([
    db.insert(members).values({ name, createdAt }).onConflictDoNothing(),
    db.delete(memberRoles).where(eq(memberRoles.member, name)),
    db.insert(memberRoles).values(rowsOf(name, given)),
  ]).pipe(Effect.orDie);
  return { name, roles: given } satisfies typeof SaveMemberOutput.Type;
});
