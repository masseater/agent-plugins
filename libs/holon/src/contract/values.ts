import { Schema, String as Str, pipe } from "effect";

/** @hime5 holon.contract.values.project-limit */
const PROJECT_LIMIT = 100;

/** @hime5 holon.contract.values.key-limit */
const KEY_LIMIT = 200;

/** @hime5 holon.contract.values.url-limit */
const URL_LIMIT = 2000;

/** @hime5 holon.contract.values.text-limit */
const TEXT_LIMIT = 60_000;

/** @hime5 holon.contract.values.first-id */
const FIRST_ID = 1;

/** @hime5 holon.contract.values.slug */
const Slug = Schema.String.check(Schema.isPattern(/^[a-z0-9][a-z0-9-]{0,39}$/u));

/** @hime5 holon.contract.values.member-name */
export const MemberName = Slug;

/** @hime5 holon.contract.values.role-name */
export const RoleName = Slug;

/** @hime5 holon.contract.values.project-id */
export const ProjectId = Schema.NonEmptyString.check(Schema.isMaxLength(PROJECT_LIMIT));

/** @hime5 holon.contract.values.request-key */
export const RequestKey = Schema.NonEmptyString.check(Schema.isMaxLength(KEY_LIMIT));

/** @hime5 holon.contract.values.request-id */
export const RequestId = Schema.Int.check(Schema.isGreaterThanOrEqualTo(FIRST_ID));

/** @hime5 holon.contract.values.body */
export const Body = Schema.NonEmptyString.check(Schema.isMaxLength(TEXT_LIMIT));

const isHttps = (text: string): boolean =>
  URL.canParse(text) && pipe(text, Str.startsWith("https://"));

/** @hime5 holon.contract.values.https-url */
export const HttpsUrl = Schema.String.check(
  Schema.isMaxLength(URL_LIMIT),
  Schema.makeFilter(isHttps, { message: "Expected a URL that starts with https://" }),
);
