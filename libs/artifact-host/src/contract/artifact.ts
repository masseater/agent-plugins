import { Schema } from "effect";

/** @hime5 artifact-host.contract.artifact.slug-pattern */
const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])?$/u;

/** @hime5 artifact-host.contract.artifact.slug-limit */
const SLUG_LIMIT = 48;

/** @hime5 artifact-host.contract.artifact.name-limit */
const NAME_LIMIT = 200;

const isHttpsOrigin = (value: string): boolean =>
  URL.canParse(value) && new URL(value).protocol === "https:" && new URL(value).origin === value;

/**
 * @hime5 artifact-host.contract.artifact.artifact-slug
 * @stability experimental
 */
export const ArtifactSlug = Schema.NonEmptyString.check(
  Schema.isMaxLength(SLUG_LIMIT),
  Schema.isPattern(SLUG_PATTERN),
);

/**
 * @hime5 artifact-host.contract.artifact.short-name
 * @stability experimental
 */
export const ShortName = Schema.NonEmptyString.check(Schema.isMaxLength(NAME_LIMIT));

/**
 * @hime5 artifact-host.contract.artifact.visibility
 * @stability experimental
 */
export const Visibility = Schema.Literals(["private", "allowlist", "unlisted"]);

/**
 * @hime5 artifact-host.contract.artifact.csp-mode
 * @stability experimental
 */
export const CspMode = Schema.Literals(["strict", "landing", "custom"]);

/**
 * @hime5 artifact-host.contract.artifact.https-origin
 * @stability experimental
 */
export const HttpsOrigin = Schema.NonEmptyString.check(
  Schema.makeFilter(isHttpsOrigin, { expected: "an https origin without a path" }),
);

/**
 * @hime5 artifact-host.contract.artifact.state-write-policy
 * @stability experimental
 */
export const StateWritePolicy = Schema.Literals(["viewers", "owner"]);

/**
 * @hime5 artifact-host.contract.artifact.token-scope
 * @stability experimental
 */
export const TokenScope = Schema.Literals(["owner", "agent", "readonly"]);

/**
 * @hime5 artifact-host.contract.artifact.new-token-input
 * @stability experimental
 */
export const NewTokenInput = Schema.Struct({ name: ShortName, scope: TokenScope });
