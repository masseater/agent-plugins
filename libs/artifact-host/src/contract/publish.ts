import { Schema } from "effect";

import {
  ArtifactSlug,
  CspMode,
  HttpsOrigin,
  ShortName,
  StateWritePolicy,
  Visibility,
} from "./artifact.ts";
import { Address } from "./inbox.ts";

/** @hime5 artifact-host.contract.publish.description-limit */
const DESCRIPTION_LIMIT = 2000;

/** @hime5 artifact-host.contract.publish.content-limit */
const CONTENT_LIMIT = 8_000_000;

/** @hime5 artifact-host.contract.publish.long-text */
const LongText = Schema.String.check(Schema.isMaxLength(DESCRIPTION_LIMIT));

/** @hime5 artifact-host.contract.publish.subscriber */
const subscriber = {
  consumerId: Schema.optionalKey(Address),
  notify: Schema.optionalKey(Address),
};

/** @hime5 artifact-host.contract.publish.labels */
const labels = {
  title: Schema.optionalKey(ShortName),
  description: Schema.optionalKey(LongText),
  project: Schema.optionalKey(Address),
};

/** @hime5 artifact-host.contract.publish.network */
const network = {
  cspMode: Schema.optionalKey(CspMode),
  allowedOrigins: Schema.Array(HttpsOrigin).pipe(Schema.optionalKey),
};

/**
 * @hime5 artifact-host.contract.publish.put-input
 * @stability experimental
 */
export const PutInput = Schema.Struct({
  slug: Schema.optionalKey(ArtifactSlug),
  content: Schema.NonEmptyString.check(Schema.isMaxLength(CONTENT_LIMIT)),
  format: Schema.optionalKey(Schema.Literals(["html", "markdown"])),
  data: Schema.optionalKey(Schema.Unknown),
  summary: Schema.optionalKey(LongText),
  ...labels,
  ...network,
  ...subscriber,
});

/**
 * @hime5 artifact-host.contract.publish.put-data-input
 * @stability experimental
 */
export const PutDataInput = Schema.Struct({
  slug: ArtifactSlug,
  data: Schema.Unknown,
  summary: Schema.optionalKey(LongText),
  ...subscriber,
});

/**
 * @hime5 artifact-host.contract.publish.rollback-input
 * @stability experimental
 */
export const RollbackInput = Schema.Struct({
  slug: ArtifactSlug,
  revision: Schema.Finite,
  ...subscriber,
});

/**
 * @hime5 artifact-host.contract.publish.mint-git-input
 * @stability experimental
 */
export const MintGitInput = Schema.Struct({
  slug: Schema.optionalKey(ArtifactSlug),
  forkFrom: Schema.optionalKey(ArtifactSlug),
  access: Schema.optionalKey(Schema.Literals(["read", "write"])),
  ttlSeconds: Schema.optionalKey(Schema.Finite),
  ...labels,
  ...network,
  ...subscriber,
});

/**
 * @hime5 artifact-host.contract.publish.mint-blob-input
 * @stability experimental
 */
export const MintBlobInput = Schema.Struct({
  slug: Schema.optionalKey(ArtifactSlug),
  fileName: ShortName,
  contentType: Schema.optionalKey(ShortName),
  summary: Schema.optionalKey(LongText),
  access: Schema.optionalKey(Schema.Literals(["read", "write"])),
  revision: Schema.optionalKey(Schema.Finite),
  ...labels,
  ...subscriber,
});

/**
 * @hime5 artifact-host.contract.publish.set-policy-input
 * @stability experimental
 */
export const SetPolicyInput = Schema.Struct({
  slug: ArtifactSlug,
  visibility: Schema.optionalKey(Visibility),
  allowedEmails: Schema.Array(Schema.NonEmptyString).pipe(Schema.optionalKey),
  stateWritePolicy: Schema.optionalKey(StateWritePolicy),
  pinnedRevision: Schema.NullOr(Schema.Finite).pipe(Schema.optionalKey),
  deleted: Schema.optionalKey(Schema.Boolean),
});

/**
 * @hime5 artifact-host.contract.publish.published
 * @stability experimental
 */
export const Published = Schema.Struct({
  slug: ArtifactSlug,
  title: Schema.String,
  url: Schema.String,
  revision: Schema.Finite,
  revisionHash: Schema.String,
  revisionUrl: Schema.String,
});

/** @hime5 artifact-host.contract.publish.place */
const place = { slug: ArtifactSlug, revision: Schema.optionalKey(Schema.Finite) };

/**
 * @hime5 artifact-host.contract.publish.get-input
 * @stability experimental
 */
export const GetInput = Schema.Struct({
  ...place,
  watch: Schema.optionalKey(Schema.Boolean),
  ...subscriber,
});

/**
 * @hime5 artifact-host.contract.publish.read-file-input
 * @stability experimental
 */
export const ReadFileInput = Schema.Struct({
  ...place,
  path: Schema.optionalKey(Schema.NonEmptyString),
  offset: Schema.optionalKey(Schema.Finite),
});

/**
 * @hime5 artifact-host.contract.publish.search-input
 * @stability experimental
 */
export const SearchInput = Schema.Struct({
  text: Schema.optionalKey(Schema.NonEmptyString),
  project: Schema.optionalKey(Address),
});
