import type { ArtifactsRepo } from "@cloudflare/workers-types";
import { Array as Arr, Clock, Effect, Option, Record, pipe } from "effect";
import { Base64 } from "effect/encoding";

import { Host, rejected } from "#/host/index.server.ts";
import type { HostError } from "#/host/index.server.ts";

import { FILE_MODE, blobOf, commitOf, treeOf } from "./git-object.server.ts";
import type { GitObject, TreeEntry } from "./git-object.server.ts";
import { MAIN_REF, receivePackBody, refusalIn } from "./receive-pack.server.ts";
import type { RefUpdate } from "./receive-pack.server.ts";

/** @hime5 artifact-host.git.repository.push-seconds */
const PUSH_SECONDS = 300;

/** @hime5 artifact-host.git.repository.milliseconds */
const MILLISECONDS = 1000;

/** @hime5 artifact-host.git.repository.receive-pack-type */
const RECEIVE_PACK_TYPE = "application/x-git-receive-pack-request";

/** @hime5 artifact-host.git.repository.commit-note */
export type CommitNote = Readonly<{ repository: string; author: string; message: string }>;

/** @hime5 artifact-host.git.repository.file-changes */
export type FileChanges = Readonly<Record<string, Option.Option<Uint8Array>>>;

/** @hime5 artifact-host.git.repository.commit-tree */
type CommitTree = Readonly<{
  before: Option.Option<string>;
  tree: string;
  objects: readonly GitObject[];
}>;

/** @hime5 artifact-host.git.repository.git-access */
export type GitAccess = Readonly<{ remote: string; authorization: string }>;

export const openRepository = (name: string): Effect.Effect<ArtifactsRepo, never, Host> =>
  Host.pipe(Effect.flatMap(({ repositories }) => Effect.promise(() => repositories.get(name))));

export const createRepository = (name: string): Effect.Effect<void, never, Host> =>
  Host.pipe(
    Effect.flatMap(({ repositories }) =>
      Effect.promise(() => repositories.create(name, { setDefaultBranch: "main" })),
    ),
    Effect.asVoid,
  );

export const forkRepository = Effect.fn(function* forkRepository(from: string, name: string) {
  const repository = yield* openRepository(from);
  yield* Effect.promise(() => repository.fork(name));
});

export const mainHash = Effect.fn(function* mainHash(name: string) {
  const repository = yield* openRepository(name);
  const { refs } = yield* Effect.promise(() => repository.listRefs({ prefix: MAIN_REF }));
  return pipe(
    refs,
    Arr.findFirst((ref) => ref.name === MAIN_REF),
    Option.map((ref) => ref.hash),
  );
});

export const gitAccess = Effect.fn(function* gitAccess(
  name: string,
  scope: Parameters<ArtifactsRepo["createToken"]>[0],
) {
  const repository = yield* openRepository(name);
  const [{ remote }, { plaintext }] = yield* Effect.promise(() =>
    Promise.all([repository.info(), repository.createToken(scope, PUSH_SECONDS)]),
  );
  return { remote, authorization: `Basic ${Base64.encode(`x:${plaintext}`)}` };
});

const push = (name: string, update: RefUpdate): Effect.Effect<void, HostError, Host> =>
  Effect.gen(function* pushObjects() {
    const { send } = yield* Host;
    const { remote, authorization } = yield* gitAccess(name, "write");
    const body = yield* receivePackBody(update);
    const response = yield* send(
      new Request(`${remote}/git-receive-pack`, {
        method: "POST",
        headers: { authorization, "content-type": RECEIVE_PACK_TYPE },
        body: Uint8Array.from(body),
      }),
    );
    const report = yield* Effect.promise(() => response.text());
    yield* Option.match(refusalIn(report), {
      onNone: () => Effect.void,
      onSome: (reason) =>
        Effect.fail(
          rejected(`The version was not saved (HTTP ${response.status.toString()}): ${reason}`),
        ),
    });
  });

const rootEntries = (
  repository: ArtifactsRepo,
  commit: Option.Option<string>,
): Effect.Effect<readonly TreeEntry[]> =>
  Option.match(commit, {
    onNone: () => Effect.succeed([]),
    onSome: (hash) =>
      Effect.promise(() => repository.readTree(hash)).pipe(Effect.map((tree) => tree ?? [])),
  });

const commitTree = (
  { repository, author, message }: CommitNote,
  { before, tree, objects }: CommitTree,
): Effect.Effect<string, HostError, Host> =>
  Effect.gen(function* commitNewTree() {
    const now = yield* Clock.currentTimeMillis;
    const commit = yield* commitOf({
      tree,
      parents: Option.toArray(before),
      author,
      message,
      seconds: Math.floor(now / MILLISECONDS),
    });
    yield* push(repository, { before, after: commit.hash, objects: [...objects, commit] });
    return commit.hash;
  });

const writtenBlobs = (
  changes: FileChanges,
): Effect.Effect<readonly (TreeEntry & Readonly<{ object: GitObject }>)[], never, Host> =>
  Effect.forEach(
    pipe(
      Record.toEntries(changes),
      Arr.flatMap(([name, content]) =>
        content.pipe(
          Option.map((bytes) => ({ name, bytes })),
          Option.toArray,
        ),
      ),
    ),
    ({ name, bytes }) =>
      blobOf(bytes).pipe(
        Effect.map((object) => ({ name, mode: FILE_MODE, hash: object.hash, object })),
      ),
    { concurrency: 1 },
  );

export const commitFiles = (
  note: CommitNote,
  changes: FileChanges,
): Effect.Effect<string, HostError, Host> =>
  Effect.gen(function* commitChangedFiles() {
    const repository = yield* openRepository(note.repository);
    const before = yield* mainHash(note.repository);
    const entries = yield* rootEntries(repository, before);
    const blobs = yield* writtenBlobs(changes);
    const kept = pipe(
      entries,
      Arr.filter(({ name }) => !Record.has(changes, name)),
    );
    const tree = yield* treeOf([...kept, ...blobs]);
    const objects = pipe(
      blobs,
      Arr.map(({ object }) => object),
    );
    return yield* commitTree(note, { before, tree: tree.hash, objects: [...objects, tree] });
  });

export const restoreCommit = (
  note: CommitNote,
  hash: string,
): Effect.Effect<string, HostError, Host> =>
  Effect.gen(function* commitOlderTree() {
    const repository = yield* openRepository(note.repository);
    const before = yield* mainHash(note.repository);
    const older = yield* Effect.promise(() => repository.readCommit(hash));
    const { treeHash } = yield* Effect.fromNullishOr(older).pipe(
      Effect.mapError(() => rejected("This version is no longer in the repository.")),
    );
    return yield* commitTree(note, { before, tree: treeHash, objects: [] });
  });
