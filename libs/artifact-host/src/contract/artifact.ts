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
 * @hime5 artifact-host.contract.artifact.visibility-by-name
 * @stability experimental
 */
export const VISIBILITY = {
  private: "private",
  allowlist: "allowlist",
  unlisted: "unlisted",
} as const;

/** @stability experimental */
export const Visibility = Schema.Literals([
  VISIBILITY.private,
  VISIBILITY.allowlist,
  VISIBILITY.unlisted,
]);

/**
 * @hime5 artifact-host.contract.artifact.csp-mode-by-name
 * @stability experimental
 */
export const CSP_MODE = { strict: "strict", landing: "landing", custom: "custom" } as const;

/** @stability experimental */
export const CspMode = Schema.Literals([CSP_MODE.strict, CSP_MODE.landing, CSP_MODE.custom]);

/**
 * @hime5 artifact-host.contract.artifact.https-origin
 * @stability experimental
 */
export const HttpsOrigin = Schema.NonEmptyString.check(
  Schema.makeFilter(isHttpsOrigin, { expected: "an https origin without a path" }),
);

/**
 * @hime5 artifact-host.contract.artifact.state-write-policy-by-name
 * @stability experimental
 */
export const STATE_WRITE_POLICY = { viewers: "viewers", owner: "owner" } as const;

/** @stability experimental */
export const StateWritePolicy = Schema.Literals([
  STATE_WRITE_POLICY.viewers,
  STATE_WRITE_POLICY.owner,
]);

/**
 * @hime5 artifact-host.contract.artifact.token-scope-by-name
 * @stability experimental
 */
export const TOKEN_SCOPE = { owner: "owner", agent: "agent", readonly: "readonly" } as const;

/** @stability experimental */
export const TokenScope = Schema.Literals([
  TOKEN_SCOPE.owner,
  TOKEN_SCOPE.agent,
  TOKEN_SCOPE.readonly,
]);

/**
 * @hime5 artifact-host.contract.artifact.new-token-input
 * @stability experimental
 */
export const NewTokenInput = Schema.Struct({ name: ShortName, scope: TokenScope });

/**
 * @hime5 artifact-host.contract.artifact.git-access-by-name
 * @stability experimental
 */
export const GIT_ACCESS = { read: "read", write: "write" } as const;

/** @stability experimental */
export const GitAccess = Schema.Literals([GIT_ACCESS.read, GIT_ACCESS.write]);

/**
 * @hime5 artifact-host.contract.artifact.role-by-name
 * @stability experimental
 */
export const ROLE = { owner: "owner", member: "member", viewer: "viewer" } as const;
