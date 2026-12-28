import { searchKeyOf } from "@r_masseater/tarnivel/like";
import { and, desc, eq } from "drizzle-orm";
import type { EffectDrizzleQueryError } from "drizzle-orm/effect-core";
import { Array as Arr, Effect, Option, String as Str, pipe } from "effect";

import type { Published } from "#/contract/index.ts";
import { settings } from "#/host/index.server.ts";
import type { Host } from "#/host/index.server.ts";
import { recordEvent, screened } from "#/inbox/index.server.ts";
import { pageText } from "#/lint/index.ts";
import { artifactRevisions, artifacts, atomically, nowIso, query } from "#/store/index.server.ts";
import type { Artifact, ArtifactRevision, Database } from "#/store/index.server.ts";

import { changedPaths, fileOf } from "./artifact-files.server.ts";

/** @hime5 artifact-host.artifact.save-revision.first-revision */
const FIRST_REVISION = 1;

/** @hime5 artifact-host.artifact.save-revision.indexed-length */
const INDEXED_LENGTH = 8000;

/** @hime5 artifact-host.artifact.save-revision.collision-retries */
const COLLISION_RETRIES = 3;

/** @hime5 artifact-host.artifact.save-revision.new-revision */
export type NewRevision = Pick<
  ArtifactRevision,
  "actorId" | "contentType" | "entryPath" | "hash" | "kind" | "summary"
>;

type Saved = typeof Published.Type;

export const latestRevision = ({
  id,
}: Pick<Artifact, "id">): Effect.Effect<Option.Option<ArtifactRevision>, never, Database> =>
  query((db) =>
    db
      .select()
      .from(artifactRevisions)
      .where(eq(artifactRevisions.artifactId, id))
      .orderBy(desc(artifactRevisions.number))
      .limit(FIRST_REVISION),
  ).pipe(Effect.map(Arr.head));

const revisionOfHash = (
  { id }: Pick<Artifact, "id">,
  hash: string,
): Effect.Effect<Option.Option<ArtifactRevision>, never, Database> =>
  query((db) =>
    db
      .select()
      .from(artifactRevisions)
      .where(and(eq(artifactRevisions.artifactId, id), eq(artifactRevisions.hash, hash))),
  ).pipe(Effect.map(Arr.head));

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

const indexedText = (
  { id, slug, title, description, project }: Artifact,
  revision: NewRevision,
): Effect.Effect<string, never, Host> =>
  Effect.gen(function* readIndexedText() {
    const labels = pipe([slug, title, description, project ?? ""], Arr.join(" "));
    if (!pipe(revision.contentType, Str.startsWith("text/html"))) {
      return `${labels} ${revision.entryPath}`;
    }
    const file = yield* fileOf({ ...revision, artifactId: id }, revision.entryPath);
    const text = pipe(
      file,
      Option.map(({ bytes }) => pageText(new TextDecoder().decode(bytes))),
      Option.getOrElse(() => ""),
    );
    return `${labels} ${pipe(text, Str.takeLeft(INDEXED_LENGTH))}`;
  });

/** @hime5 artifact-host.artifact.save-revision.insertion */
type Insertion = Readonly<{
  artifact: Artifact;
  revision: NewRevision;
  searchKey: string;
  createdAt: string;
}>;

const insertAfter = (
  { artifact: { id }, revision, searchKey, createdAt }: Insertion,
  before: Option.Option<ArtifactRevision>,
): Effect.Effect<ArtifactRevision, EffectDrizzleQueryError, Database> => {
  const number = Option.match(before, {
    onNone: () => FIRST_REVISION,
    onSome: (latest) => latest.number + FIRST_REVISION,
  });
  const saved = { ...revision, artifactId: id, number, createdAt };
  return atomically((db) => [
    db.insert(artifactRevisions).values(saved),
    db
      .update(artifacts)
      .set({ headRevision: number, updatedAt: createdAt, searchKey })
      .where(eq(artifacts.id, id)),
  ]).pipe(Effect.as(saved));
};

/** @hime5 artifact-host.artifact.save-revision.inserted */
type Inserted = Readonly<{
  before: Option.Option<ArtifactRevision>;
  saved: ArtifactRevision;
  added: boolean;
}>;

const insertOnce = (
  insertion: Insertion,
): Effect.Effect<Inserted, EffectDrizzleQueryError, Database> =>
  Effect.gen(function* insertUnlessKnown() {
    const { artifact, revision } = insertion;
    const known = yield* revisionOfHash(artifact, revision.hash);
    if (Option.isSome(known)) {
      return { before: known, saved: known.value, added: false };
    }
    const before = yield* latestRevision(artifact);
    const saved = yield* insertAfter(insertion, before);
    return { before, saved, added: true };
  });

const pathsChangedSince = (
  before: Option.Option<ArtifactRevision>,
  after: ArtifactRevision,
): Effect.Effect<readonly string[], never, Host> =>
  Option.match(before, {
    onNone: () => Effect.succeed([after.entryPath]),
    onSome: ({ kind, hash }) => {
      if (kind === "blob" || after.kind === "blob") {
        return Effect.succeed([after.entryPath]);
      }
      return changedPaths(after.artifactId, hash, after.hash);
    },
  });

const announceRevision = (
  artifact: Artifact,
  before: Option.Option<ArtifactRevision>,
  saved: ArtifactRevision,
): Effect.Effect<void, never, Database | Host> =>
  Effect.gen(function* announce() {
    const paths = yield* pathsChangedSince(before, saved);
    const { preview, ...verdict } = yield* screened(saved.summary, { trusted: true });
    yield* recordEvent({
      artifact,
      actorId: saved.actorId,
      blocking: false,
      payload: {
        kind: "file_pushed",
        revision: saved.number,
        beforeHash: pipe(before, Option.match({ onNone: () => "", onSome: ({ hash }) => hash })),
        afterHash: saved.hash,
        changedPaths: paths,
        sanitizedSummary: preview,
        ...verdict,
      },
    });
  });

export const saveRevision = (
  artifact: Artifact,
  revision: NewRevision,
): Effect.Effect<Saved, never, Database | Host> =>
  Effect.gen(function* save() {
    const text = yield* indexedText(artifact, revision);
    const createdAt = yield* nowIso;
    const insertion = { artifact, revision, searchKey: searchKeyOf(text), createdAt };
    const { before, saved, added } = yield* insertOnce(insertion).pipe(
      Effect.retry({ times: COLLISION_RETRIES }),
      Effect.orDie,
    );
    if (added) {
      yield* announceRevision(artifact, before, saved);
    }
    return yield* publishedAt(artifact, saved);
  });
