import { Array as Arr, Effect, Option, Struct, pipe } from "effect";

import type { Published } from "#/contract/index.ts";
import { mainHash, openRepository } from "#/git/index.server.ts";
import type { CommitNote } from "#/git/index.server.ts";
import type { Host, HostError } from "#/host/index.server.ts";
import { watch } from "#/inbox/index.server.ts";
import type { Subscription } from "#/inbox/index.server.ts";
import type { Artifact, ArtifactRevision, Database } from "#/store/index.server.ts";

import { contentTypeOf, entryPathOf, filesAt } from "./artifact-files.server.ts";
import { latestRevision, saveRevision } from "./save-revision.server.ts";

export type Saved = typeof Published.Type;

/** @hime5 artifact-host.artifact.commit-artifact.publishing */
export type Publishing<Success> = Effect.Effect<Success, HostError, Database | Host>;

/** @hime5 artifact-host.artifact.commit-artifact.author */
type Author = Subscription & Readonly<{ actorId: string; summary: string }>;

/** @hime5 artifact-host.artifact.commit-artifact.commit */
type Commit = (note: CommitNote) => Effect.Effect<string, HostError, Host>;

/** @hime5 artifact-host.artifact.commit-artifact.conflict-retries */
const CONFLICT_RETRIES = 1;

const savedCommit = (
  artifact: Artifact,
  { actorId, summary, hash }: Pick<ArtifactRevision, "actorId" | "hash" | "summary">,
): Effect.Effect<Saved, never, Database | Host> =>
  Effect.gen(function* saveCommit() {
    const files = yield* filesAt({ artifactId: artifact.id, hash });
    const paths = pipe(files, Arr.map(Struct.get("path")));
    const entryPath = entryPathOf(paths);
    const contentType = contentTypeOf(entryPath);
    const revision = { kind: "git", hash, entryPath, contentType, summary, actorId } as const;
    return yield* saveRevision(artifact, revision);
  });

export const publish = (
  artifact: Artifact,
  { actorId, summary, ...subscription }: Author,
  commit: Commit,
): Publishing<Saved> =>
  Effect.gen(function* commitAndSave() {
    const message = pipe(
      Option.liftPredicate(summary, (text) => text !== ""),
      Option.getOrElse(() => "Update"),
    );
    const note = { repository: artifact.id, author: actorId, message };
    const hash = yield* commit(note).pipe(Effect.retry({ times: CONFLICT_RETRIES }));
    yield* watch(artifact.id, subscription);
    return yield* savedCommit(artifact, { actorId, summary, hash });
  });

export const authorOf = (
  { summary = "", ...input }: Subscription & Readonly<{ summary?: string }>,
  actorId: string,
): Author => ({ ...pipe(input, Struct.pick(["consumerId", "notify"])), actorId, summary });

const messageOf = (repository: string, hash: string): Effect.Effect<string, never, Host> =>
  openRepository(repository).pipe(
    Effect.flatMap((opened) => Effect.promise(() => opened.readCommit(hash))),
    Effect.map((commit) =>
      Option.fromNullishOr(commit).pipe(
        Option.map(({ message }) => message),
        Option.getOrElse(() => ""),
      ),
    ),
  );

export const recordPush = (
  artifact: Artifact,
  actorId: string,
): Effect.Effect<Option.Option<Saved>, never, Database | Host> =>
  Effect.gen(function* record() {
    const latest = yield* latestRevision(artifact);
    const known = latest.pipe(Option.map(Struct.get("hash")));
    const head = yield* mainHash(artifact.id);
    const fresh = head.pipe(Option.filter((hash) => !Option.contains(known, hash)));
    if (Option.isNone(fresh)) {
      return Option.none();
    }
    const hash = fresh.value;
    const summary = yield* messageOf(artifact.id, hash);
    return yield* savedCommit(artifact, { actorId, summary, hash }).pipe(Effect.asSome);
  });
