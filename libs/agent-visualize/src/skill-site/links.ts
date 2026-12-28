import { SKILL_FILE } from "@r_masseater/glossary";
import { Array as Arr, Function as Fn, Option, pipe, Record as Rec, String as Str } from "effect";

import { isSafeLink } from "#/document/index.ts";

import { routeOf } from "./book.ts";
import type { Book, Page } from "./book.ts";
import type { Skill } from "./skill.ts";

/** @hime5 agent-visualize.skill-site.links.resolve-href */
export type ResolveHref = (href: string) => Option.Option<string>;

/** @hime5 agent-visualize.skill-site.links.target */
type Target = readonly [string, string];

/** @hime5 agent-visualize.skill-site.links.placeholder-origin */
const ORIGIN = "https://agent-visualize.invalid/";

/** @hime5 agent-visualize.skill-site.links.data-first-arity */
const DATA_FIRST_ARITY = 2;

/** @hime5 agent-visualize.skill-site.links.github-prefix */
const GITHUB = "https://github.com/";

const urlPath = (path: string): string =>
  pipe(encodeURI(path), Str.replaceAll("?", "%3F"), Str.replaceAll("#", "%23"));

export const hrefOf: {
  (page: Page): (book: Book) => string;
  (book: Book, page: Page): string;
} = Fn.dual(DATA_FIRST_ARITY, (book: Book, page: Page): string =>
  urlPath(routeOf(book.name, page)),
);

export const sourcePath = (skill: Skill): string => `${skill.name}/${SKILL_FILE}`;

export const referencePath = (input: { readonly skill: Skill; readonly file: string }): string =>
  `${input.skill.name}/${input.file}`;

const targetsOf =
  (book: Book) =>
  (skill: Skill): readonly Target[] => [
    [sourcePath(skill), hrefOf(book, { kind: "skill", name: skill.name })],
    ...pipe(
      skill.references,
      Arr.map(({ file }): Target => [
        referencePath({ skill, file }),
        hrefOf(book, { kind: "reference", name: skill.name, file }),
      ]),
    ),
  ];

const decoded = Option.liftThrowable(decodeURIComponent);

/** @hime5 agent-visualize.skill-site.links.site */
interface Site {
  readonly book: Book;
  readonly skillsUrl: string;
  readonly targets: Readonly<Record<string, string>>;
}

const skillsUrlOf = (book: Book): string => {
  const directory = pipe(
    book.directory,
    Option.map((value) => `${value}/`),
    Option.getOrElse(Fn.constant("")),
  );
  return new URL(`${directory}skills/`, ORIGIN).href;
};

const pageTarget = ({ skillsUrl, targets }: Site, url: URL): Option.Option<string> =>
  pipe(
    `${url.origin}${url.pathname}`,
    Option.liftPredicate(Str.startsWith(skillsUrl)),
    Option.map(Str.slice(skillsUrl.length)),
    Option.flatMap(decoded),
    Option.flatMap((file) => Rec.get(targets, file)),
    Option.map((target) => `${target}${url.hash}`),
  );

const repositoryFile = (book: Book, url: URL): Option.Option<string> =>
  pipe(
    book.repository,
    Option.filter(Str.startsWith(GITHUB)),
    Option.map((repository) => `${repository}/blob/HEAD${url.pathname}${url.hash}`),
  );

const hasScheme = (href: string): boolean =>
  URL.canParse(href) || Str.startsWith("//")(href) || Str.startsWith("#")(href);

const resolveAgainst =
  (site: Site) =>
  (document: string): ResolveHref =>
  (href) => {
    if (hasScheme(href)) {
      return Option.liftPredicate(href, isSafeLink);
    }
    return pipe(
      Option.liftThrowable(() => new URL(href, `${site.skillsUrl}${urlPath(document)}`))(),
      Option.flatMap((url) =>
        pipe(
          pageTarget(site, url),
          Option.orElse(() => repositoryFile(site.book, url)),
        ),
      ),
      Option.orElse(() => Option.some(href)),
    );
  };

export const linkResolver = (book: Book): ((document: string) => ResolveHref) => {
  const targets = pipe(book.skills, Arr.flatMap(targetsOf(book)), Rec.fromEntries);
  return resolveAgainst({ book, skillsUrl: skillsUrlOf(book), targets });
};
