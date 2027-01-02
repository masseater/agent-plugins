import { and, asc, count, eq } from "drizzle-orm";
import { Array as Arr, Effect, Option, Predicate, Record as Rec, Struct, pipe } from "effect";

import { ROLE_KIND } from "#/contract/index.ts";
import { isOpen, memberRoles, members, query, requests, roles } from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";

import { listed } from "./caller.server.ts";
import { refused } from "./refused.ts";
import type { Refused } from "./refused.ts";

/** @hime5 holon.requests.destination.unfinished-limit */
const UNFINISHED_LIMIT = 200;

/** @hime5 holon.requests.destination.absent-amount */
const ABSENT_AMOUNT = 0;

/** @hime5 holon.requests.destination.worker-role */
export type WorkerRole = Readonly<{
  name: string;
  takes: string;
  isDefault: boolean;
  members: readonly string[];
}>;

/** @hime5 holon.requests.destination.wanted */
export type Wanted = Readonly<{ role?: string | undefined; member?: string | undefined }>;

/** @hime5 holon.requests.destination.destination */
export type Destination = Readonly<{
  role: string;
  member: Option.Option<string>;
  notify: readonly string[];
}>;

/** @hime5 holon.requests.destination.worker-roles */
export const workerRoles: Effect.Effect<readonly WorkerRole[], never, Database> = query((db) =>
  db
    .select({
      name: roles.name,
      takes: roles.takes,
      isDefault: roles.isDefault,
      member: members.name,
    })
    .from(roles)
    .leftJoin(memberRoles, eq(memberRoles.role, roles.name))
    .leftJoin(members, eq(members.name, memberRoles.member))
    .where(eq(roles.kind, ROLE_KIND.worker))
    .orderBy(asc(roles.name), asc(members.createdAt), asc(members.name)),
).pipe(
  Effect.map((rows) =>
    pipe(
      rows,
      Arr.groupBy(Struct.get("name")),
      Rec.values,
      Arr.map((group) => {
        const { name, takes, isDefault } = Arr.headNonEmpty(group);
        return {
          name,
          takes,
          isDefault,
          members: pipe(group, Arr.map(Struct.get("member")), Arr.filter(Predicate.isNotNull)),
        };
      }),
    ),
  ),
);

const nameList = (found: readonly WorkerRole[]): string =>
  pipe(found, Arr.map(Struct.get("name")), listed);

const named = (found: readonly WorkerRole[], role: string): Effect.Effect<WorkerRole, Refused> =>
  pipe(
    found,
    Arr.findFirst(({ name }) => name === role),
    Effect.fromOption,
    Effect.mapError(() =>
      refused(`No worker role is named "${role}". Worker roles: ${nameList(found)}.`),
    ),
  );

const heldBy =
  (member: string) =>
  ({ members: holders }: WorkerRole): boolean =>
    pipe(holders, Arr.contains(member));

const unnamed = (
  found: readonly WorkerRole[],
  { member }: Wanted,
): Effect.Effect<WorkerRole, Refused> => {
  const allowed = Option.match(Option.fromUndefinedOr(member), {
    onNone: () => found,
    onSome: (wanted) => pipe(found, Arr.filter(heldBy(wanted))),
  });
  return pipe(
    allowed,
    Arr.findFirst(({ isDefault }) => isDefault),
    Effect.fromOption,
    Effect.mapError(() =>
      refused(`Name the role to send this to. Worker roles: ${nameList(allowed)}.`),
    ),
  );
};

const addressed = (role: WorkerRole, member: string): Effect.Effect<Destination, Refused> => {
  const { name, members: holders } = role;
  if (heldBy(member)(role)) {
    return Effect.succeed({ role: name, member: Option.some(member), notify: [member] });
  }
  return Effect.fail(
    refused(`"${member}" does not have the role "${name}". Members with it: ${listed(holders)}.`),
  );
};

const placed = (role: WorkerRole, { member }: Wanted): Effect.Effect<Destination, Refused> => {
  const { name, members: holders } = role;
  if (Arr.isReadonlyArrayEmpty(holders)) {
    return Effect.fail(
      refused(`Nobody has the role "${name}", so the request was not saved. Choose another role.`),
    );
  }
  return Option.match(Option.fromUndefinedOr(member), {
    onNone: () => Effect.succeed({ role: name, member: Option.none(), notify: holders }),
    onSome: (wanted) => addressed(role, wanted),
  });
};

export const destinationOf = Effect.fn(function* destinationOf(wanted: Wanted) {
  const found = yield* workerRoles;
  const role = yield* Option.match(Option.fromUndefinedOr(wanted.role), {
    onNone: () => unnamed(found, wanted),
    onSome: (name) => named(found, name),
  });
  return yield* placed(role, wanted);
});

export const requireRoom = Effect.fn(function* requireRoom(role: string) {
  const rows = yield* query((db) =>
    db
      .select({ unfinished: count() })
      .from(requests)
      .where(and(eq(requests.role, role), isOpen)),
  );
  const unfinished = pipe(
    Arr.head(rows),
    Option.match({ onNone: () => ABSENT_AMOUNT, onSome: Struct.get("unfinished") }),
  );
  if (unfinished >= UNFINISHED_LIMIT) {
    return yield* refused(
      `The role "${role}" already has ${unfinished} unfinished requests. This limit stops a loop that keeps sending. Tell the person before you send more.`,
    );
  }
  return yield* Effect.void;
});
