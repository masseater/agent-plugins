import { containingPattern } from "@r_masseater/tarnivel/like";
import { and, desc, eq, isNull, like } from "drizzle-orm";
import { Array as Arr, Effect, Option, pipe } from "effect";

import type { Published } from "#/contract/index.ts";
import { missing, settings } from "#/host/index.server.ts";
import type { Host, HostError } from "#/host/index.server.ts";
import { artifactRevisions, artifacts, query } from "#/store/index.server.ts";
import type { Artifact, ArtifactRevision, Database } from "#/store/index.server.ts";

/** @hime5 artifact-host.artifact.find-artifact.page-size */
const PAGE_SIZE = 50;

/** @hime5 artifact-host.artifact.find-artifact.history-size */
const HISTORY_SIZE = 200;

/** @hime5 artifact-host.artifact.find-artifact.newest */
const NEWEST = 1;

/** @hime5 artifact-host.artifact.find-artifact.filter */
export type ArtifactFilter = Readonly<{
  text?: string;
  project?: string;
}>;

export type Saved = typeof Published.Type;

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

const latestRevisions = (
  { id }: Pick<Artifact, "id">,
  count: number,
): Effect.Effect<readonly ArtifactRevision[], never, Database> =>
  query((db) =>
    db
      .select()
      .from(artifactRevisions)
      .where(eq(artifactRevisions.artifactId, id))
      .orderBy(desc(artifactRevisions.number))
      .limit(count),
  );

export const listRevisions = (
  artifact: Pick<Artifact, "id">,
): Effect.Effect<readonly ArtifactRevision[], never, Database> =>
  latestRevisions(artifact, HISTORY_SIZE);

export const latestRevision = (
  artifact: Pick<Artifact, "id">,
): Effect.Effect<Option.Option<ArtifactRevision>, never, Database> =>
  latestRevisions(artifact, NEWEST).pipe(Effect.map(Arr.head));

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

export const publishedAt = (
  { slug, title }: Pick<Artifact, "slug" | "title">,
  { number, hash }: Pick<ArtifactRevision, "hash" | "number">,
): Effect.Effect<Saved, never, Host> =>
  settings.pipe(
    Effect.map(({ appUrl }) => {
      const url = `${appUrl}/a/${slug}`;
      return {
        slug,
        title,
        url,
        revision: number,
        revisionHash: hash,
        revisionUrl: `${url}/v/${number}`,
      };
    }),
  );
