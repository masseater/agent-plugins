import { Array as Arr, Option, String as Str, pipe } from "effect";

const parseUrl = (url: string): Option.Option<URL> =>
  Option.liftThrowable((raw: string) => new URL(raw))(url);

/** @hime5 agent-md-rules.web-links.github-hosts */
const GITHUB_HOSTS: ReadonlySet<string> = new Set([
  "github.com",
  "raw.githubusercontent.com",
  "gist.github.com",
]);

/** @hime5 agent-md-rules.web-links.wayback-host */
const WAYBACK_HOST = "web.archive.org";

/** @hime5 agent-md-rules.web-links.account-host */
const ACCOUNT_HOST = "claude.ai";

/** @hime5 agent-md-rules.web-links.open-sections */
const OPEN_SECTIONS: ReadonlySet<string> = new Set(["public", "share"]);

/** @hime5 agent-md-rules.web-links.timestamp-pattern */
const TIMESTAMP_PATTERN = /^\d{14}$/u;

/** @hime5 agent-md-rules.web-links.origin-segments */
const ORIGIN_SEGMENTS = 3;

/** @hime5 agent-md-rules.web-links.fragment */
const FRAGMENT = /#.*$/su;

/**
 * @hime5 agent-md-rules.web-links.archived-link
 * @internal
 */
export interface ArchivedLink {
  readonly original: string;
  readonly timestamp: string;
}

/** @internal */
export const isWebUrl = (url: string): boolean =>
  Option.exists(
    parseUrl(url),
    (parsed) => parsed.protocol === "http:" || parsed.protocol === "https:",
  );

/** @internal */
export const isGithubUrl = (url: string): boolean =>
  Option.exists(
    parseUrl(url),
    (parsed) => parsed.protocol === "https:" && GITHUB_HOSTS.has(parsed.hostname),
  );

const isAccountUrl = (url: string): boolean =>
  Option.exists(parseUrl(url), ({ hostname, pathname }) => {
    const [, section = ""] = Str.split(pathname, "/");
    return hostname === ACCOUNT_HOST && !OPEN_SECTIONS.has(section);
  });

/** @internal */
export const archivedLinkOf = (url: string): Option.Option<ArchivedLink> => {
  const [web, timestamp, ...rest] = pipe(Str.split(url, "/"), Arr.drop(ORIGIN_SEGMENTS));
  const original = Arr.join(rest, "/");
  return pipe(
    parseUrl(url),
    Option.filter(({ protocol, hostname }) => protocol === "https:" && hostname === WAYBACK_HOST),
    Option.flatMap(() => Option.fromUndefinedOr(timestamp)),
    Option.filter((time) => web === "web" && TIMESTAMP_PATTERN.test(time) && isWebUrl(original)),
    Option.map((time) => ({ original, timestamp: time })),
  );
};

/** @internal */
export const pageOf = (url: string): string => Str.replace(FRAGMENT, "")(url);

/** @internal */
export const snapshotUrlOf = ({ original, timestamp }: ArchivedLink): string =>
  `https://${WAYBACK_HOST}/web/${timestamp}/${pageOf(original)}`;

/** @internal */
export const needsArchive = (url: string): boolean =>
  isWebUrl(url) && !isGithubUrl(url) && !isAccountUrl(url) && Option.isNone(archivedLinkOf(url));
