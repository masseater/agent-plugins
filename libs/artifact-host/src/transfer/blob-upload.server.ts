import { Effect, Option, Schema, String as Str, pipe } from "effect";

import { blobKey, findArtifact, saveRevision } from "#/artifact/index.server.ts";
import type { Publishing, Saved } from "#/artifact/index.server.ts";
import { Host, rejected, sealing } from "#/host/index.server.ts";

/** @hime5 artifact-host.transfer.blob-upload.upload-content */
const UploadContent = Schema.Struct({
  slug: Schema.String,
  hash: Schema.String,
  fileName: Schema.String,
  contentType: Schema.String,
  summary: Schema.String,
  actorId: Schema.String,
});

/** @hime5 artifact-host.transfer.blob-upload.upload-pass */
export const uploadPass = sealing("upload", UploadContent);

/** @hime5 artifact-host.transfer.blob-upload.blob-limit */
const BLOB_LIMIT = 26_214_400;

/** @hime5 artifact-host.transfer.blob-upload.upload-path */
const UPLOAD_PATH = "/blob/";

/** @hime5 artifact-host.transfer.blob-upload.too-large */
const tooLarge = rejected("One file can be 25 MiB. Push larger sets of files with git.");

export const uploadPassAt = ({ pathname }: URL): Option.Option<string> =>
  pipe(
    Option.some(pathname),
    Option.filter(Str.startsWith(UPLOAD_PATH)),
    Option.map(Str.slice(UPLOAD_PATH.length)),
  );

const bodyOf = (request: Request): Publishing<ArrayBuffer> => {
  if (Number(request.headers.get("content-length")) > BLOB_LIMIT) {
    return Effect.fail(tooLarge);
  }
  return Effect.promise(() => request.arrayBuffer()).pipe(
    Effect.filterOrFail(
      (body) => body.byteLength <= BLOB_LIMIT,
      () => tooLarge,
    ),
  );
};

export const receiveBlob = (request: Request, pass: string): Publishing<Saved> =>
  Effect.gen(function* receive() {
    const { slug, fileName, ...given } = yield* uploadPass.unseal(pass);
    const artifact = yield* findArtifact(slug);
    const body = yield* bodyOf(request);
    const { blobs } = yield* Host;
    const key = blobKey({ artifactId: artifact.id, hash: given.hash });
    yield* Effect.promise(() => blobs.put(key, body));
    return yield* saveRevision(artifact, { ...given, kind: "blob", entryPath: fileName });
  });
