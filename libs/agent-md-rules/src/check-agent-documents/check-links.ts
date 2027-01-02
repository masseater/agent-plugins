import { tag, descendants, destinationOf } from "@r_masseater/y8";
import {
  Array as Arr,
  Boolean as Bool,
  Match,
  Option,
  Predicate,
  Record as Rec,
  Result,
  String as Str,
  pipe,
} from "effect";

import {
  SNAPSHOT_LIST,
  archivedLinkOf,
  isGithubUrl,
  isSkillUrl,
  isWebUrl,
  keyOf,
  needsArchive,
  pageOf,
  parseSkillUrl,
} from "#/skill/index.ts";
import type { SkillIndex } from "#/skill/index.ts";

import type { Finding, RuleId } from "./finding.ts";
import type { MarkdownNode, RuleContext } from "./y8-types.ts";

/** @hime5 agent-md-rules.check-links.github-file */
const GITHUB_FILE_HOST = "github.com";

/** @hime5 agent-md-rules.check-links.github-file-kinds */
const GITHUB_FILE_KINDS: ReadonlySet<string> = new Set(["blob", "tree", "raw"]);

/** @hime5 agent-md-rules.check-links.github-raw */
const GITHUB_RAW_HOST = "raw.githubusercontent.com";

/** @hime5 agent-md-rules.check-links.github-gist */
const GITHUB_GIST_HOST = "gist.github.com";

/** @hime5 agent-md-rules.check-links.gist-id */
const GIST_ID = /^[0-9a-f]+$/u;

/** @hime5 agent-md-rules.check-links.no-ref */
const NO_REF = "the latest revision";

/** @hime5 agent-md-rules.check-links.commit */
const COMMIT = /^[0-9a-f]{40}$/u;

/** @hime5 agent-md-rules.check-links.separator */
const SEPARATOR = "/";

/** @hime5 agent-md-rules.check-links.no-findings */
const NO_FINDINGS: readonly Finding[] = [];

/** @hime5 agent-md-rules.check-links.report */
type Report = (rule: RuleId, message: string) => Finding;

/** @hime5 agent-md-rules.check-links.place */
interface Place {
  readonly index: SkillIndex;
  readonly report: Report;
}

const reporterOf =
  (node: MarkdownNode): Report =>
  (rule, message) => ({ rule, node, message });

const checkSkillUrl = ({ index, report }: Place, url: string): readonly Finding[] =>
  Option.match(parseSkillUrl(url), {
    onNone: () => [report("reference-form", `"${url}" must be written as <skill:package#skill>.`)],
    onSome: (reference) =>
      Bool.match(index.hasSkill(reference), {
        onTrue: () => NO_FINDINGS,
        onFalse: () => [
          report(
            "reference-target",
            `${keyOf(reference)} is not a skill of this repository or of an installed package.`,
          ),
        ],
      }),
  });

const checkRelative = ({ report }: Place, url: string): readonly Finding[] => {
  if (Str.startsWith(SEPARATOR)(url)) {
    return [report("absolute-path", `"${url}" must be a path relative to this file.`)];
  }
  return NO_FINDINGS;
};

const isNonEmptySegment = (part: string | undefined): part is string =>
  Predicate.isNotUndefined(part) && Str.isNonEmpty(part);

const githubFileRef = (parts: readonly string[]): Option.Option<string> => {
  const [, first, second, third, fourth] = parts;
  if (
    isNonEmptySegment(first) &&
    isNonEmptySegment(second) &&
    Predicate.isNotUndefined(third) &&
    GITHUB_FILE_KINDS.has(third) &&
    isNonEmptySegment(fourth)
  ) {
    return Option.some(fourth);
  }
  return Option.none();
};

const githubRawRef = (parts: readonly string[]): Option.Option<string> => {
  const [, first, second, third] = parts;
  if (isNonEmptySegment(first) && isNonEmptySegment(second) && isNonEmptySegment(third)) {
    return Option.some(third);
  }
  return Option.none();
};

const githubGistRef = (parts: readonly string[]): Option.Option<string> => {
  const [, first, second, third] = parts;
  if (!isNonEmptySegment(first) || !Predicate.isNotUndefined(second) || !GIST_ID.test(second)) {
    return Option.none();
  }
  if (isNonEmptySegment(third)) {
    return Option.some(third);
  }
  return Option.some(NO_REF);
};

const refOf = (url: string): Option.Option<string> =>
  pipe(
    Option.liftThrowable((raw: string) => new URL(raw))(url),
    Option.filter((parsed) => parsed.protocol === "https:"),
    Option.flatMap((parsed): Option.Option<string> => {
      const parts = Str.split(parsed.pathname, SEPARATOR);
      if (parsed.hostname === GITHUB_FILE_HOST) {
        return githubFileRef(parts);
      }
      if (parsed.hostname === GITHUB_RAW_HOST) {
        return githubRawRef(parts);
      }
      if (parsed.hostname === GITHUB_GIST_HOST) {
        return githubGistRef(parts);
      }
      return Option.none();
    }),
  );

const checkGithub = ({ report }: Place, url: string): readonly Finding[] =>
  pipe(
    refOf(url),
    Option.filter((ref) => !COMMIT.test(ref)),
    Option.match({
      onNone: () => NO_FINDINGS,
      onSome: (ref) => [
        report("unpinned-url", `"${url}" points to "${ref}"; pin it to a full commit SHA.`),
      ],
    }),
  );

const checkListed = ({ index, report }: Place, url: string): readonly Finding[] =>
  Result.match(index.snapshots, {
    onFailure: ({ message }) => [
      report(
        "unarchived-url",
        `"${url}" cannot be looked up, because ${SNAPSHOT_LIST} is not readable: ${message}`,
      ),
    ],
    onSuccess: (snapshots) => {
      if (Rec.has(snapshots, pageOf(url))) {
        return NO_FINDINGS;
      }
      return [
        report(
          "unarchived-url",
          `"${url}" has no archived copy in ${SNAPSHOT_LIST}. Run \`agent-md-rules archive\`.`,
        ),
      ];
    },
  });

const checkCopy = (place: Place, url: string): readonly Finding[] =>
  Option.match(archivedLinkOf(url), {
    onNone: () => NO_FINDINGS,
    onSome: ({ original }) => [
      place.report(
        "archived-url",
        `"${url}" must be the URL of the page, ${original}. Run \`agent-md-rules archive\`, which moves the copy to ${SNAPSHOT_LIST}.`,
      ),
    ],
  });

const checkLink =
  (index: SkillIndex) =>
  (node: MarkdownNode): readonly Finding[] => {
    const place: Place = { index, report: reporterOf(node) };
    return Option.match(destinationOf(node), {
      onNone: () => NO_FINDINGS,
      onSome: (destination) =>
        Match.value(destination).pipe(
          Match.when(isSkillUrl, (url) => checkSkillUrl(place, url)),
          Match.when(isGithubUrl, (url) => checkGithub(place, url)),
          Match.when(needsArchive, (url) => checkListed(place, url)),
          Match.when(isWebUrl, (url) => checkCopy(place, url)),
          Match.when(
            (url) => URL.canParse(url),
            () => NO_FINDINGS,
          ),
          Match.orElse((url) => checkRelative(place, url)),
        ),
    });
  };

/** @internal */
export const checkLinks = (context: RuleContext, index: SkillIndex): readonly Finding[] =>
  pipe(
    descendants(context.root),
    Arr.filter((node) => node.type === tag().link),
    Arr.flatMap(checkLink(index)),
  );
