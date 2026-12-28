import { Array as Arr, Effect, Option, Struct, pipe } from "effect";

import { ROLE, enter, revisionFor, revisionsFor } from "#/access/index.server.ts";
import type { Actor, Entrance } from "#/access/index.server.ts";
import type { Publishing } from "#/artifact/index.server.ts";
import { publishedAt } from "#/artifact/index.server.ts";
import { frameUrl } from "#/delivery/index.server.ts";
import { listThreads, readState } from "#/review/index.server.ts";
import type { ArtifactRevision, Database, Decision } from "#/store/index.server.ts";
import type { ArtifactShown } from "#/view/index.ts";

import { currentZone } from "./current-actor.server.ts";
import { namingNow } from "./display-name.server.ts";
import type { Naming } from "./display-name.server.ts";
import { decisionNameOf, readStanding } from "./read-review.server.ts";
import type { Standing } from "./read-review.server.ts";

const viewerOf = (actor: Actor): Option.Option<string> => {
  if (actor.kind === "person") {
    return Option.some(actor.email);
  }
  return Option.none();
};

const versionOf =
  (naming: Naming) =>
  ({
    number,
    actorId,
    summary,
    createdAt,
    kind,
  }: ArtifactRevision): ArtifactShown["versions"][0] => ({
    number,
    author: naming(actorId),
    summary,
    createdAt,
    restorable: kind === "git",
  });

const decidedOf = (
  naming: Naming,
  { decidedBy, decidedAt }: Decision,
): Pick<ArtifactShown["answers"][0], "decidedAt" | "decidedBy"> => ({
  decidedBy: naming(decidedBy),
  decidedAt,
});

const reviewOf = (naming: Naming, found: Option.Option<Decision>): ArtifactShown["review"] =>
  pipe(
    found,
    Option.flatMap((row) =>
      decisionNameOf(row.chosenValue).pipe(
        Option.map((decision) => ({ decision, note: row.rationale, ...decidedOf(naming, row) })),
      ),
    ),
    Option.getOrNull,
  );

const threadsFor = (
  { artifact, role }: Entrance,
  naming: Naming,
): Effect.Effect<ArtifactShown["threads"], never, Database> => {
  if (role === ROLE.viewer) {
    return Effect.succeed([]);
  }
  return listThreads(artifact).pipe(
    Effect.map(
      Arr.map((thread) =>
        Struct.evolve(thread, {
          comments: Arr.map(Struct.evolve({ author: naming })),
        }),
      ),
    ),
  );
};

const namingFor = ({ role }: Entrance): Effect.Effect<Naming, never, Database> => {
  if (role === ROLE.viewer) {
    return Effect.succeed(() => "");
  }
  return namingNow;
};

const seenReview = ({ role }: Entrance, { review }: Standing): Option.Option<Decision> =>
  pipe(
    review,
    Option.filter(() => role !== ROLE.viewer),
  );

const canSetState = ({ artifact, role }: Entrance): boolean =>
  role === ROLE.owner || (role === ROLE.member && artifact.stateWritePolicy === "viewers");

type Conversation = Pick<
  ArtifactShown,
  "answers" | "createdBy" | "review" | "state" | "threads" | "versions"
>;

const conversationOf = (
  entrance: Entrance,
  revision: number,
): Effect.Effect<Conversation, never, Database> =>
  Effect.gen(function* readConversation() {
    const { artifact } = entrance;
    const { naming, standing, state, versions } = yield* Effect.all(
      {
        naming: namingFor(entrance),
        standing: readStanding(artifact, revision),
        state: readState(artifact),
        versions: revisionsFor(entrance),
      },
      { concurrency: "unbounded" },
    );
    const threads = yield* threadsFor(entrance, naming);
    return {
      threads,
      state,
      createdBy: naming(artifact.createdBy),
      versions: pipe(versions, Arr.map(versionOf(naming))),
      review: reviewOf(naming, seenReview(entrance, standing)),
      answers: pipe(
        standing.answers,
        Arr.map((row) => ({
          ...pipe(row, Struct.pick(["chosenValue", "questionKey"])),
          ...decidedOf(naming, row),
        })),
      ),
    };
  });

const latestFor = (
  { artifact: { headRevision, pinnedRevision } }: Entrance,
  versions: Conversation["versions"],
): number => {
  if (pinnedRevision !== null && Arr.isReadonlyArrayEmpty(versions)) {
    return pinnedRevision;
  }
  return headRevision;
};

export const artifactView = (
  slug: string,
  version: number | null,
  actor: Actor,
): Publishing<ArtifactShown> =>
  Effect.gen(function* viewIt() {
    const entrance = yield* enter(slug, actor);
    const { artifact, role } = entrance;
    const revision = yield* revisionFor(entrance, Option.fromNullOr(version));
    const conversation = yield* conversationOf(entrance, revision.number);
    const address = yield* frameUrl(artifact, revision);
    const { url } = yield* publishedAt(artifact, revision);
    const timeZone = yield* currentZone;
    return {
      ...conversation,
      slug,
      timeZone,
      url,
      role,
      title: artifact.title,
      viewer: Option.getOrNull(viewerOf(actor)),
      revision: revision.number,
      latestRevision: latestFor(entrance, conversation.versions),
      frameUrl: address,
      canSetState: canSetState(entrance),
      sharing: pipe(artifact, Struct.pick(["visibility", "allowedEmails", "pinnedRevision"])),
    };
  });
