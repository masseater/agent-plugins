import { DateTime, Duration, Effect, Number as Num, Option, Struct, pipe } from "effect";

import { actorIdOf, enter, requireWriter, revisionFor } from "#/access/index.server.ts";
import type { Actor, Entrance } from "#/access/index.server.ts";
import { contentTypeOf, openArtifact, recordPush } from "#/artifact/index.server.ts";
import type { Creation, Labels, Publishing } from "#/artifact/index.server.ts";
import type { MintBlobInput, MintGitInput } from "#/contract/index.ts";
import { frameUrl } from "#/delivery/index.server.ts";
import { newId, rejected, settings } from "#/host/index.server.ts";
import { watch } from "#/inbox/index.server.ts";
import type { Artifact } from "#/store/index.server.ts";

import { uploadPass } from "./blob-upload.server.ts";
import { gitPass } from "./git-pass.server.ts";

/** @hime5 artifact-host.transfer.mint.shortest-seconds */
const SHORTEST_SECONDS = 60;

/** @hime5 artifact-host.transfer.mint.usual-seconds */
const USUAL_SECONDS = 900;

/** @hime5 artifact-host.transfer.mint.longest-seconds */
const LONGEST_SECONDS = 3600;

/** @hime5 artifact-host.transfer.mint.blob-minutes */
const BLOB_MINUTES = 10;

/** @hime5 artifact-host.transfer.mint.git-grant */
export type GitGrant = Readonly<{
  slug: string;
  url: string;
  remote: string;
  username: string;
  password: string;
  branch: string;
  expiresAt: string;
}>;

/** @hime5 artifact-host.transfer.mint.blob-grant */
export type BlobGrant = Readonly<{
  slug: string;
  url: string;
  fileUrl: string;
  method: "GET" | "PUT";
  transferUrl: string;
  expiresAt: string;
}>;

/** @hime5 artifact-host.transfer.mint.minted-url */
type MintedUrl = Pick<BlobGrant, "method" | "transferUrl"> & Readonly<{ artifact: Artifact }>;

/** @hime5 artifact-host.transfer.mint.blob-ttl */
const BLOB_TTL = Duration.minutes(BLOB_MINUTES);

export const expiryOf = (ttl: Duration.Duration): Effect.Effect<string> =>
  DateTime.now.pipe(Effect.map(DateTime.addDuration(ttl)), Effect.map(DateTime.formatIso));

/** @hime5 artifact-host.transfer.mint.unnamed */
const unnamed = rejected("Name the artifact to read with slug.");

const readable = (slug: string | undefined, actor: Actor): Publishing<Entrance> =>
  Effect.fromNullishOr(slug).pipe(
    Effect.mapError(() => unnamed),
    Effect.flatMap((name) => enter(name, actor)),
  );

const writable = (labels: Labels, creation: Creation, actor: Actor): Publishing<Artifact> =>
  requireWriter(actor).pipe(
    Effect.andThen(openArtifact(labels, creation)),
    Effect.tap((artifact) => recordPush(artifact, creation.actorId)),
  );

const gitTarget = (
  { forkFrom, access = "write", ...input }: typeof MintGitInput.Type,
  actor: Actor,
  actorId: string,
): Publishing<Artifact> => {
  if (access === "read") {
    return readable(input.slug, actor).pipe(Effect.map(Struct.get("artifact")));
  }
  const labels = pipe(
    input,
    Struct.pick(["slug", "title", "description", "project", "cspMode", "allowedOrigins"]),
  );
  return writable(labels, { actorId, forkFrom: Option.fromNullishOr(forkFrom) }, actor);
};

export const mintGit = (input: typeof MintGitInput.Type, actor: Actor): Publishing<GitGrant> =>
  Effect.gen(function* grantGit() {
    const { access = "write", ttlSeconds = USUAL_SECONDS, consumerId = actorIdOf(actor) } = input;
    const { slug, id } = yield* gitTarget(input, actor, consumerId);
    yield* watch(id, input);
    const seconds = pipe(
      ttlSeconds,
      Num.clamp({ minimum: SHORTEST_SECONDS, maximum: LONGEST_SECONDS }),
    );
    const ttl = Duration.seconds(seconds);
    const password = yield* gitPass.seal({ slug, access, actorId: consumerId }, ttl);
    const expiresAt = yield* expiryOf(ttl);
    const { appUrl } = yield* settings;
    return {
      slug,
      url: `${appUrl}/a/${slug}`,
      remote: `${appUrl}/git/${slug}.git`,
      username: "artifact",
      password,
      branch: "main",
      expiresAt,
    };
  });

const downloadUrl = (input: typeof MintBlobInput.Type, actor: Actor): Publishing<MintedUrl> =>
  Effect.gen(function* signDownload() {
    const entrance = yield* readable(input.slug, actor);
    const revision = yield* revisionFor(entrance, Option.fromNullishOr(input.revision));
    const root = yield* frameUrl(entrance.artifact, revision);
    const transferUrl = `${root}${encodeURI(revision.entryPath)}`;
    return { artifact: entrance.artifact, method: "GET", transferUrl };
  });

const blobTarget = (
  { title, fileName, ...input }: typeof MintBlobInput.Type,
  actor: Actor,
  actorId: string,
): Publishing<Artifact> => {
  const labels = {
    ...pipe(input, Struct.pick(["slug", "description", "project"])),
    title: title ?? fileName,
  };
  return writable(labels, { actorId, forkFrom: Option.none() }, actor);
};

const uploadUrl = (input: typeof MintBlobInput.Type, actor: Actor): Publishing<MintedUrl> =>
  Effect.gen(function* signUpload() {
    const { fileName, summary = "", consumerId = actorIdOf(actor) } = input;
    const { contentType = contentTypeOf(fileName) } = input;
    const artifact = yield* blobTarget(input, actor, consumerId);
    yield* watch(artifact.id, input);
    const hash = yield* newId;
    const { slug } = artifact;
    const content = { slug, hash, fileName, contentType, summary, actorId: consumerId };
    const pass = yield* uploadPass.seal(content, BLOB_TTL);
    const { appUrl } = yield* settings;
    return { artifact, method: "PUT", transferUrl: `${appUrl}/blob/${pass}` };
  });

const mintedUrl = (input: typeof MintBlobInput.Type, actor: Actor): Publishing<MintedUrl> => {
  if (input.access === "read") {
    return downloadUrl(input, actor);
  }
  return uploadUrl(input, actor);
};

export const mintBlob = (input: typeof MintBlobInput.Type, actor: Actor): Publishing<BlobGrant> =>
  Effect.gen(function* grantBlob() {
    const { artifact, method, transferUrl } = yield* mintedUrl(input, actor);
    const { appUrl } = yield* settings;
    const expiresAt = yield* expiryOf(BLOB_TTL);
    const { slug } = artifact;
    return {
      slug,
      url: `${appUrl}/a/${slug}`,
      fileUrl: `${appUrl}/raw/${slug}/latest/`,
      method,
      transferUrl,
      expiresAt,
    };
  });
