import { containingPattern } from "@r_masseater/tarnivel/like";
import { and, desc, eq, isNull, like } from "drizzle-orm";
import { Array as Arr, Effect, Option, pipe } from "effect";

import { missing } from "#/host/index.server.ts";
import type { HostError } from "#/host/index.server.ts";
import { artifactRevisions, artifacts, query } from "#/store/index.server.ts";
import type { Artifact, ArtifactRevision, Database } from "#/store/index.server.ts";

/** @hime5 artifact-host.artifact.find-artifact.page-size */
const PAGE_SIZE = 50;

/** @hime5 artifact-host.artifact.find-artifact.history-size */
const HISTORY_SIZE = 200;

/** @hime5 artifact-host.artifact.find-artifact.filter */
export type ArtifactFilter = Readonly<{
  text?: string;
  project?: string;
}>;

const firstOr404 = <Row>(rows: readonly Row[]): Effect.Effect<Row, HostError> =>
  Effect.fromOption(Arr.head(rows)).pipe(Effect.mapError(missing));

export const findArtifact = (slug: string): Effect.Effect<Artifact, HostError, Database> =>
  query((db) =>
    db
      .select()
      .from(artifacts)
      .where(and(eq(artifacts.slug, slug), isNull(artifacts.deletedAt))),
  ).pipe(Effect.flatMap(firstOr404));

export const findRevision = (
  { id }: Pick<Artifact, "id">,
  number: number,
): Effect.Effect<ArtifactRevision, HostError, Database> =>
  query((db) =>
    db
      .select()
      .from(artifactRevisions)
      .where(and(eq(artifactRevisions.artifactId, id), eq(artifactRevisions.number, number))),
  ).pipe(Effect.flatMap(firstOr404));

export const listRevisions = ({
  id,
}: Pick<Artifact, "id">): Effect.Effect<readonly ArtifactRevision[], never, Database> =>
  query((db) =>
    db
      .select()
      .from(artifactRevisions)
      .where(eq(artifactRevisions.artifactId, id))
      .orderBy(desc(artifactRevisions.number))
      .limit(HISTORY_SIZE),
  );

export const searchArtifacts = ({
  text,
  project,
}: ArtifactFilter): Effect.Effect<readonly Artifact[], never, Database> => {
  const conditions = [
    pipe(
      Option.fromNullishOr(text),
      Option.map((term) => like(artifacts.searchKey, containingPattern(term))),
    ),
    pipe(
      Option.fromNullishOr(project),
      Option.map((name) => eq(artifacts.project, name)),
    ),
  ];
  return query((db) =>
    db
      .select()
      .from(artifacts)
      .where(and(isNull(artifacts.deletedAt), ...pipe(conditions, Arr.getSomes)))
      .orderBy(desc(artifacts.updatedAt))
      .limit(PAGE_SIZE),
  );
};
