import { eq } from "drizzle-orm";
import { Array as Arr, Effect, Option, String as Str, pipe } from "effect";

import { createRepository, forkRepository } from "#/git/index.server.ts";
import { newId, rejected } from "#/host/index.server.ts";
import type { Host, HostError } from "#/host/index.server.ts";
import { artifacts, nowIso, query } from "#/store/index.server.ts";
import type { Artifact, Database } from "#/store/index.server.ts";

import { findArtifact } from "./find-artifact.server.ts";

/** @hime5 artifact-host.artifact.open-artifact.suffix-length */
const SUFFIX_LENGTH = 6;

/** @hime5 artifact-host.artifact.open-artifact.stem-length */
const STEM_LENGTH = 36;

/** @hime5 artifact-host.artifact.open-artifact.no-revision */
const NO_REVISION = 0;

/** @hime5 artifact-host.artifact.open-artifact.labels */
export type Labels = Readonly<{
  slug?: string;
  title?: string;
  description?: string;
  project?: string;
  cspMode?: Artifact["cspMode"];
  allowedOrigins?: readonly string[];
}>;

/** @hime5 artifact-host.artifact.open-artifact.creation */
export type Creation = Readonly<{ actorId: string; forkFrom: Option.Option<string> }>;

const slugFrom = (title: string): Effect.Effect<string, never, Host> =>
  newId.pipe(
    Effect.map((id) => {
      const stem = pipe(
        title,
        Str.toLowerCase,
        Str.replaceAll(/[^a-z0-9]+/gu, "-"),
        Str.takeLeft(STEM_LENGTH),
        Str.replaceAll(/^-+|-+$/gu, ""),
      );
      return pipe(
        [stem, pipe(id, Str.takeLeft(SUFFIX_LENGTH))],
        Arr.filter(Str.isNonEmpty),
        Arr.join("-"),
      );
    }),
  );

const prepareRepository = (
  id: string,
  forkFrom: Option.Option<string>,
): Effect.Effect<void, HostError, Database | Host> =>
  Option.match(forkFrom, {
    onNone: () => createRepository(id),
    onSome: (slug) =>
      findArtifact(slug).pipe(Effect.flatMap((source) => forkRepository(source.id, id))),
  });

const createArtifact = (
  labels: Labels,
  { actorId, forkFrom }: Creation,
): Effect.Effect<Artifact, HostError, Database | Host> =>
  Effect.gen(function* create() {
    const id = yield* newId;
    const { slug = yield* slugFrom(labels.title ?? "") } = labels;
    const now = yield* nowIso;
    yield* prepareRepository(id, forkFrom);
    yield* query((db) =>
      db.insert(artifacts).values({
        id,
        title: slug,
        searchKey: slug,
        ...labels,
        slug,
        headRevision: NO_REVISION,
        createdBy: actorId,
        createdAt: now,
        updatedAt: now,
      }),
    );
    return yield* findArtifact(slug);
  });

const relabeled = (
  { id, slug }: Artifact,
  labels: Labels,
): Effect.Effect<Artifact, HostError, Database> =>
  Effect.gen(function* relabel() {
    const updatedAt = yield* nowIso;
    yield* query((db) =>
      db
        .update(artifacts)
        .set({ ...labels, slug, updatedAt })
        .where(eq(artifacts.id, id)),
    );
    return yield* findArtifact(slug);
  });

const reserved = (slug: string): HostError =>
  rejected(`"${slug}" belongs to a deleted artifact. Choose another slug.`);

export const existingArtifact = (
  slug: string | undefined,
): Effect.Effect<Option.Option<Artifact>, HostError, Database> =>
  Option.match(Option.fromNullishOr(slug), {
    onNone: () => Effect.succeedNone,
    onSome: (name) =>
      query((db) => db.select().from(artifacts).where(eq(artifacts.slug, name))).pipe(
        Effect.map(Arr.head),
        Effect.filterOrFail(
          Option.match({ onNone: () => true, onSome: ({ deletedAt }) => deletedAt === null }),
          () => reserved(name),
        ),
      ),
  });

export const openArtifact = (
  labels: Labels,
  creation: Creation,
): Effect.Effect<Artifact, HostError, Database | Host> =>
  existingArtifact(labels.slug).pipe(
    Effect.flatMap(
      Option.match({
        onNone: () => createArtifact(labels, creation),
        onSome: (artifact) => relabeled(artifact, labels),
      }),
    ),
  );
