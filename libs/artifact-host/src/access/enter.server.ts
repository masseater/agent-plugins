import { Array as Arr, Effect, Option, pipe } from "effect";

import { findArtifact, findRevision, listRevisions } from "#/artifact/index.server.ts";
import { ROLE, STATE_WRITE_POLICY, TOKEN_SCOPE, VISIBILITY } from "#/contract/index.ts";
import { missing, refused, settings } from "#/host/index.server.ts";
import type { Host, HostError } from "#/host/index.server.ts";
import type { Artifact, ArtifactRevision, Database } from "#/store/index.server.ts";

import type { Actor } from "./actor.ts";

export type Role = (typeof ROLE)[keyof typeof ROLE];

const TOKEN_ROLES = { owner: ROLE.owner, agent: ROLE.member, readonly: ROLE.viewer };

/** @hime5 artifact-host.access.enter.entrance */
export type Entrance = Readonly<{ artifact: Artifact; role: Role; actor: Actor }>;

export const isViewer = ({ role }: Entrance): boolean => role === ROLE.viewer;

export const canSetState = ({ artifact, role }: Entrance): boolean =>
  role === ROLE.owner ||
  (role === ROLE.member && artifact.stateWritePolicy === STATE_WRITE_POLICY.viewers);

export const isOwner = (actor: Actor): Effect.Effect<boolean, never, Host> =>
  settings.pipe(
    Effect.map(({ owners }) => {
      if (actor.kind === "token") {
        return actor.scope === TOKEN_SCOPE.owner;
      }
      return actor.kind === "person" && pipe(owners, Arr.contains(actor.email));
    }),
  );

const roleOf = (
  { visibility, allowedEmails }: Artifact,
  actor: Actor,
  owns: boolean,
): Option.Option<Role> => {
  if (owns) {
    return Option.some(ROLE.owner);
  }
  if (actor.kind === "token") {
    return Option.some(TOKEN_ROLES[actor.scope]);
  }
  if (visibility === VISIBILITY.private) {
    return Option.none();
  }
  if (actor.kind === "person" && pipe(allowedEmails, Arr.contains(actor.email))) {
    return Option.some(ROLE.member);
  }
  return pipe(
    Option.some(ROLE.viewer),
    Option.filter(() => visibility === VISIBILITY.unlisted),
  );
};

export const enter = Effect.fn(function* enter(
  slug: string,
  actor: Actor,
): Effect.fn.Return<Entrance, HostError, Database | Host> {
  const artifact = yield* findArtifact(slug);
  const owns = yield* isOwner(actor);
  const role = yield* Effect.fromOption(roleOf(artifact, actor, owns)).pipe(
    Effect.mapError(missing),
  );
  return { artifact, role, actor };
});

export const enterAsMember = (
  slug: string,
  actor: Actor,
): Effect.Effect<Entrance, HostError, Database | Host> =>
  enter(slug, actor).pipe(
    Effect.filterOrFail(
      ({ role }) => role !== ROLE.viewer,
      () => refused("Only the owner and the invited people can do this."),
    ),
  );

export const requireWriter = (actor: Actor): Effect.Effect<void, HostError> => {
  if (actor.kind === "token" && actor.scope !== TOKEN_SCOPE.readonly) {
    return Effect.void;
  }
  return Effect.fail(refused("This token can only read."));
};

const seesEveryRevision = ({ actor, role, artifact }: Entrance): boolean =>
  actor.kind === "token" || role === ROLE.owner || artifact.pinnedRevision === null;

export const revisionsFor = (
  entrance: Entrance,
): Effect.Effect<readonly ArtifactRevision[], never, Database> => {
  if (seesEveryRevision(entrance)) {
    return listRevisions(entrance.artifact);
  }
  return Effect.succeed([]);
};

export const revisionFor = (
  entrance: Entrance,
  number: Option.Option<number>,
): Effect.Effect<ArtifactRevision, HostError, Database> => {
  const { headRevision, pinnedRevision } = entrance.artifact;
  if (pinnedRevision === null || seesEveryRevision(entrance)) {
    return findRevision(
      entrance.artifact,
      Option.getOrElse(number, () => headRevision),
    );
  }
  const asked = Option.getOrElse(number, () => pinnedRevision);
  if (asked !== pinnedRevision) {
    return Effect.fail(missing());
  }
  return findRevision(entrance.artifact, pinnedRevision);
};
