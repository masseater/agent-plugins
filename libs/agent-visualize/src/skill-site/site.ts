import { MARKDOWN_EXTENSION, SKILL_FILE } from "@r_masseater/glossary";
import { withoutPrefix, withoutSuffix } from "@r_masseater/quinvaro";
import { Array as Arr, Effect, Option, Schema, String as Str, pipe } from "effect";

import { NO_MARKUP, ENGLISH, el, raw } from "#/document/index.ts";
import type { Html } from "#/document/index.ts";
import {
  Blocks,
  outlineOf,
  parseMarkdown,
  plainText,
  splitTitle,
  textOf,
} from "#/markdown/index.ts";
import { Page, SITE_SCRIPT, SITE_STYLE, searchIndexOf } from "#/page/index.ts";
import type { Link, NavItem, SearchEntryData, Site } from "#/page/index.ts";

import { groupSkills, orderedSkills, routeOf } from "./book.ts";
import type { Book, Page as Route } from "./book.ts";
import { hrefOf, linkResolver, referencePath, sourcePath } from "./links.ts";
import type { ResolveHref } from "./links.ts";
import { bookIntro, bookList, skillIntro, skillList, skillOutro } from "./pages.ts";
import type { Reference, Skill } from "./skill.ts";

/** @hime5 agent-visualize.skill-site.site.site-file */
export interface SiteFile {
  readonly path: string;
  readonly content: string;
}

/** @hime5 agent-visualize.skill-site.site.asset-directory */
export const ASSET_DIRECTORY = "_agent-visualize";

/** @hime5 agent-visualize.skill-site.site.style-path */
const STYLE_PATH = `${ASSET_DIRECTORY}/site.css`;

/** @hime5 agent-visualize.skill-site.site.script-path */
const SCRIPT_PATH = `${ASSET_DIRECTORY}/site.js`;

/** @hime5 agent-visualize.skill-site.site.search-path */
const SEARCH_PATH = `${ASSET_DIRECTORY}/search.js`;

/** @hime5 agent-visualize.skill-site.site.index-file */
const INDEX = "index.html";

/** @hime5 agent-visualize.skill-site.site.root */
const ROOT = "/";

/** @hime5 agent-visualize.skill-site.site.neighbour-step */
const NEIGHBOUR_STEP = 1;

/** @hime5 agent-visualize.skill-site.site.sole-count */
const SOLE_COUNT = 1;

/** @hime5 agent-visualize.skill-site.site.references-directory */
const REFERENCES = "references/";

/** @hime5 agent-visualize.skill-site.site.assets */
const ASSETS: readonly SiteFile[] = [
  { path: STYLE_PATH, content: SITE_STYLE },
  { path: SCRIPT_PATH, content: SITE_SCRIPT },
];

/** @hime5 agent-visualize.skill-site.site.head */
const HEAD: readonly Html[] = [
  el("link", { rel: "stylesheet", href: `/${STYLE_PATH}` }),
  el("script", { src: `/${SCRIPT_PATH}` }),
];

const taggedError = Schema.TaggedError;

export class SamePathError extends taggedError<SamePathError, { readonly brand: unique symbol }>()(
  "SamePathError",
  { path: Schema.String, reason: Schema.String },
) {}

/** @hime5 agent-visualize.skill-site.site.built */
interface Built {
  readonly files: readonly SiteFile[];
  readonly entries: readonly SearchEntryData[];
}

/** @hime5 agent-visualize.skill-site.site.context */
interface Context {
  readonly book: Book;
  readonly site: Site;
  readonly order: readonly Skill[];
  readonly resolveFrom: (document: string) => ResolveHref;
}

/** @hime5 agent-visualize.skill-site.site.document */
interface Document {
  readonly route: Route;
  readonly source: string;
  readonly fallbackTitle: string;
  readonly body: string;
  readonly raw: SiteFile;
  readonly description: string;
  readonly trail: readonly string[];
  readonly intro: readonly Html[];
  readonly outro: readonly Html[];
  readonly prev: Option.Option<Link>;
  readonly next: Option.Option<Link>;
}

const filePath = withoutPrefix(ROOT);

const pagePath = (book: Book, route: Route): string =>
  `${filePath(routeOf(book.name, route))}${INDEX}`;

const withoutMarkdown = withoutSuffix(MARKDOWN_EXTENSION);

const skillRoute = ({ name }: Skill): Route => ({ kind: "skill", name });

const skillLink = (book: Book, skill: Skill): Link => ({
  title: skill.name,
  href: hrefOf(book, skillRoute(skill)),
});

const overviewLink = (book: Book): Link => ({
  title: book.name,
  href: hrefOf(book, { kind: "overview" }),
});

const skillItem =
  (book: Book) =>
  (skill: Skill): NavItem => ({
    ...skillLink(book, skill),
    children: pipe(
      skill.references,
      Arr.map(({ file }) => ({
        title: pipe(file, withoutPrefix(REFERENCES), withoutMarkdown),
        href: hrefOf(book, { kind: "reference", name: skill.name, file }),
        children: [],
      })),
    ),
  });

const siteOf = (books: readonly Book[], book: Book): Site => ({
  title: book.name,
  home: hrefOf(book, { kind: "overview" }),
  note: `v${book.version}`,
  switches: pipe(books, Arr.map(overviewLink)),
  groups: [
    {
      title: Option.none(),
      items: [{ ...overviewLink(book), title: "Overview", children: [] }],
    },
    ...pipe(
      groupSkills(book.skills),
      Arr.map(({ type, skills }) => ({
        title: Option.some(type),
        items: pipe(skills, Arr.map(skillItem(book))),
      })),
    ),
  ],
  labels: ENGLISH,
  searchIndex: `/${SEARCH_PATH}`,
  head: HEAD,
  themeToggle: true,
});

const neighbour = ({ book, order }: Context, skill: Skill, step: number): Option.Option<Link> =>
  pipe(
    order,
    Arr.findFirstIndex(({ name }) => name === skill.name),
    Option.flatMap((index) => Arr.get(order, index + step)),
    Option.map((found) => skillLink(book, found)),
  );

const skillDocument = (context: Context, skill: Skill): Document => ({
  route: skillRoute(skill),
  source: sourcePath(skill),
  fallbackTitle: skill.name,
  body: skill.body,
  raw: {
    path: filePath(routeOf(context.book.name, { kind: "source", name: skill.name })),
    content: skill.text,
  },
  description: skill.description,
  trail: [context.book.name, ...Option.toArray(skill.type)],
  intro: skillIntro(context.book, skill),
  outro: skillOutro(skill),
  prev: neighbour(context, skill, -NEIGHBOUR_STEP),
  next: neighbour(context, skill, NEIGHBOUR_STEP),
});

const referenceDocument =
  ({ book }: Context, skill: Skill) =>
  ({ file, text }: Reference): Document => {
    const source = referencePath({ skill, file });
    return {
      route: { kind: "reference", name: skill.name, file },
      source,
      fallbackTitle: withoutMarkdown(file),
      body: text,
      raw: { path: `${book.name}/${source}`, content: text },
      description: "",
      trail: [book.name, skill.name],
      intro: [],
      outro: [],
      prev: Option.none(),
      next: Option.none(),
    };
  };

/** @hime5 agent-visualize.skill-site.site.blob */
const BLOB = "/blob/HEAD/";

/** @hime5 agent-visualize.skill-site.site.raw */
const RAW = "/raw/HEAD/";

const imageSource =
  (resolve: ResolveHref) =>
  (src: string): string =>
    pipe(
      resolve(src),
      Option.map(Str.replace(BLOB, RAW)),
      Option.getOrElse(() => ""),
    );

const builtDocument =
  ({ book, site, resolveFrom }: Context) =>
  (document: Document): Built => {
    const blocks = parseMarkdown(document.body);
    const { title: heading, body } = splitTitle(blocks);
    const { idOf, toc } = outlineOf(blocks);
    const resolve = resolveFrom(document.source);
    const title = pipe(
      heading,
      Option.filter((block) => block.type === "heading"),
      Option.map(({ content }) => plainText(content)),
      Option.filter(Str.isNonEmpty),
      Option.getOrElse(() => document.fallbackTitle),
    );
    const url = hrefOf(book, document.route);
    const page = Page({
      site,
      title,
      titleId: pipe(heading, Option.flatMap(idOf)),
      description: document.description,
      standalone: true,
      current: url,
      trail: document.trail,
      toc,
      intro: document.intro,
      body: Blocks(body, {
        labels: ENGLISH,
        linkOf: resolve,
        imageOf: imageSource(resolve),
        idOf,
      }),
      outro: document.outro,
      prev: document.prev,
      next: document.next,
    });
    return {
      files: [{ path: pagePath(book, document.route), content: page.html }, document.raw],
      entries: [
        {
          title,
          place: `${book.name} / ${withoutSuffix(`/${SKILL_FILE}`)(document.source)}`,
          url,
          text: `${document.description} ${textOf(body)}`,
        },
      ],
    };
  };

const overview = ({ book, site }: Context): SiteFile => ({
  path: pagePath(book, { kind: "overview" }),
  content: Page({
    site,
    title: book.name,
    titleId: Option.none(),
    description: book.description,
    standalone: true,
    current: site.home,
    trail: [],
    toc: [],
    intro: bookIntro(book),
    body: NO_MARKUP,
    outro: skillList(book),
    prev: Option.none(),
    next: Option.none(),
  }).html,
});

const builtBook =
  (books: readonly Book[]) =>
  (book: Book): Built => {
    const context: Context = {
      book,
      site: siteOf(books, book),
      order: orderedSkills(groupSkills(book.skills)),
      resolveFrom: linkResolver(book),
    };
    const documents = pipe(
      book.skills,
      Arr.flatMap((skill) => [
        skillDocument(context, skill),
        ...pipe(skill.references, Arr.map(referenceDocument(context, skill))),
      ]),
      Arr.map(builtDocument(context)),
    );
    return {
      files: [
        overview(context),
        ...pipe(
          documents,
          Arr.flatMap(({ files }) => files),
        ),
      ],
      entries: pipe(
        documents,
        Arr.flatMap(({ entries }) => entries),
      ),
    };
  };

const redirectOf = (books: readonly Book[]): Option.Option<string> =>
  pipe(
    Arr.head(books),
    Option.filter(() => books.length === SOLE_COUNT),
    Option.map(({ name }) => `0;url=${routeOf(name, { kind: "overview" })}`),
  );

const landing = (books: readonly Book[]): SiteFile => {
  const refresh = pipe(
    redirectOf(books),
    Option.map((content) => el("meta", { "http-equiv": "refresh", content })),
    Option.toArray,
  );
  const head = el(
    "head",
    {},
    el("meta", { charset: "utf8" }),
    el("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
    refresh,
    el("title", {}, "Skills"),
    HEAD,
  );
  const article = el("article", { class: "article" }, el("h1", {}, "Skills"), bookList(books));
  const body = el("body", {}, el("main", { class: "main" }, article));
  const page = raw(`<!doctype html>\n${el("html", { lang: ENGLISH.lang }, head, body).html}`);
  return { path: INDEX, content: page.html };
};

const requireOwnPaths = Effect.fn(function* requireOwnPaths(files: readonly SiteFile[]) {
  const paths = pipe(
    files,
    Arr.map(({ path }) => path),
  );
  const again = pipe(
    Arr.groupBy(paths, (path) => path),
    (groups) => Arr.findFirst(paths, (path) => (groups[path] ?? []).length > SOLE_COUNT),
  );
  if (Option.isSome(again)) {
    return yield* SamePathError.make({
      path: again.value,
      reason:
        "two pages would be written to this file; two packages have this name, or a skill has a Markdown file and a nested skill of the same name",
    });
  }
  return files;
});

/** @internal */
export const skillSite = Effect.fn(function* skillSite(input: {
  readonly books: readonly Book[];
  readonly landing: boolean;
}) {
  const built = pipe(input.books, Arr.map(builtBook(input.books)));
  const search = yield* searchIndexOf(
    pipe(
      built,
      Arr.flatMap(({ entries }) => entries),
    ),
  );
  const root = pipe(
    Option.liftPredicate(input.books, () => input.landing),
    Option.map(landing),
    Option.toArray,
  );
  return yield* requireOwnPaths([
    ...pipe(
      built,
      Arr.flatMap(({ files }) => files),
    ),
    ...root,
    ...ASSETS,
    { path: SEARCH_PATH, content: search },
  ]);
});
