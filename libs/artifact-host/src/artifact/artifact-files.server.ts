import type { ArtifactsTreePathEntry } from "@cloudflare/workers-types";
import { baseName, hasExtension } from "@r_masseater/quinvaro";
import { Array as Arr, Effect, Option, Order, String as Str, pipe } from "effect";
import { Mime } from "effect/http";

import { openRepository } from "#/git/index.server.ts";
import { Host } from "#/host/index.server.ts";
import type { ArtifactRevision } from "#/store/index.server.ts";

/** @hime5 artifact-host.artifact.artifact-files.data-file */
export const DATA_FILE = "data.json";

/** @hime5 artifact-host.artifact.artifact-files.index-file */
export const INDEX_FILE = "index.html";

/** @hime5 artifact-host.artifact.artifact-files.binary-type */
const BINARY_TYPE = "application/octet-stream";

/** @hime5 artifact-host.artifact.artifact-files.html-type */
export const HTML_TYPE = "text/html; charset=utf-8";

/** @hime5 artifact-host.artifact.artifact-files.artifact-file */
export type ArtifactFile = Readonly<{ bytes: ArrayBuffer; contentType: string }>;

/** @hime5 artifact-host.artifact.artifact-files.revision-key */
export type RevisionKey = Pick<
  ArtifactRevision,
  "artifactId" | "contentType" | "entryPath" | "hash" | "kind"
>;

const withCharset = (type: string): string => {
  if (pipe(type, Str.startsWith("text/")) || type === "application/json") {
    return `${type}; charset=utf-8`;
  }
  return type;
};

export const contentTypeOf = (path: string): string =>
  pipe(Mime.getType(path), Option.match({ onNone: () => BINARY_TYPE, onSome: withCharset }));

export const blobKey = ({ artifactId, hash }: Pick<RevisionKey, "artifactId" | "hash">): string =>
  `blobs/${artifactId}/${hash}`;

const treePage = (
  repository: string,
  ref: string,
  cursor: Readonly<{ cursor?: string }>,
): Effect.Effect<readonly ArtifactsTreePathEntry[], never, Host> =>
  Effect.gen(function* readPage() {
    const opened = yield* openRepository(repository);
    const page = yield* Effect.promise(() => opened.readTree({ ref, recursive: true, ...cursor }));
    if (page === null) {
      return [];
    }
    const rest = yield* Option.match(Option.fromNullishOr(page.cursor), {
      onNone: () => Effect.succeed([]),
      onSome: (next) => treePage(repository, ref, { cursor: next }),
    });
    return [...page.entries, ...rest];
  });

export const filesAt = ({
  artifactId,
  hash,
}: Pick<RevisionKey, "artifactId" | "hash">): Effect.Effect<
  readonly ArtifactsTreePathEntry[],
  never,
  Host
> =>
  treePage(artifactId, hash, {}).pipe(
    Effect.map(Arr.filter(({ type }) => type === "blob" || type === "exec")),
  );

const depthOf = (path: string): number => pipe(path, Str.split("/"), Arr.length);

/** @hime5 artifact-host.artifact.artifact-files.shallow-first */
const shallowFirst = Order.combine(
  Order.mapInput(Order.Number, depthOf),
  Order.mapInput(Order.String, (path: string) => path),
);

export const entryPathOf = (paths: readonly string[]): string => {
  const ordered = pipe(
    paths,
    Arr.sortWith((path) => path, shallowFirst),
  );
  const pages = pipe(ordered, Arr.filter(hasExtension([".html", ".htm"])));
  return pipe(
    pages,
    Arr.findFirst((path) => baseName(path) === INDEX_FILE),
    Option.orElse(() => Arr.head(pages)),
    Option.orElse(() => Arr.head(ordered)),
    Option.getOrElse(() => INDEX_FILE),
  );
};

/** @hime5 artifact-host.artifact.artifact-files.path-offset */
const PATH_OFFSET = 41;

const fileKeys = (files: readonly ArtifactsTreePathEntry[]): readonly string[] =>
  pipe(
    files,
    Arr.map(({ path, hash }) => `${hash} ${path}`),
  );

const pathOfKey = (key: string): string => pipe(key, Str.slice(PATH_OFFSET));

export const changedPaths = Effect.fn(function* changedPaths(
  artifactId: string,
  before: string,
  after: string,
) {
  const [older, newer] = yield* Effect.all(
    [filesAt({ artifactId, hash: before }), filesAt({ artifactId, hash: after })],
    { concurrency: "unbounded" },
  );
  const [old, fresh] = [fileKeys(older), fileKeys(newer)];
  return pipe(
    [...pipe(old, Arr.difference(fresh)), ...pipe(fresh, Arr.difference(old))],
    Arr.map(pathOfKey),
    Arr.dedupe,
    Arr.sortWith((path) => path, Order.String),
  );
});

const gitFile = (
  { artifactId, hash }: RevisionKey,
  path: string,
): Effect.Effect<Option.Option<ArtifactFile>, never, Host> =>
  Effect.gen(function* readGitFile() {
    const repository = yield* openRepository(artifactId);
    const file = yield* Effect.promise(() => repository.readFile({ ref: hash, path }));
    if (file === null) {
      return Option.none();
    }
    const bytes = yield* Effect.promise(() => file.arrayBuffer());
    return Option.some({ bytes, contentType: contentTypeOf(path) });
  });

const storedFile = (
  revision: RevisionKey,
  path: string,
): Effect.Effect<Option.Option<ArtifactFile>, never, Host> =>
  Effect.gen(function* readStoredFile() {
    if (path !== revision.entryPath) {
      return Option.none();
    }
    const { blobs } = yield* Host;
    const object = yield* Effect.promise(() => blobs.get(blobKey(revision)));
    if (object === null) {
      return Option.none();
    }
    const bytes = yield* Effect.promise(() => object.arrayBuffer());
    return Option.some({ bytes, contentType: revision.contentType });
  });

export const fileOf = (
  revision: RevisionKey,
  path: string,
): Effect.Effect<Option.Option<ArtifactFile>, never, Host> => {
  if (revision.kind === "blob") {
    return storedFile(revision, path);
  }
  return gitFile(revision, path);
};
