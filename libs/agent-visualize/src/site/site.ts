import { MARKDOWN_EXTENSION } from "@r_masseater/glossary";
import { Array as Arr, Effect, Option, Path, String as Str, pipe, Function as Fn } from "effect";

import { FONTS, JAPANESE, el, raw } from "#/document/index.ts";
import type { Html } from "#/document/index.ts";
import { Blocks, textOf } from "#/markdown/index.ts";
import type { Outline, Page as Listed } from "#/outline-vocabulary/index.ts";
import { placePages, readOutline } from "#/outline/index.ts";
import type { Contents } from "#/outline/index.ts";
import { Page, SITE_SCRIPT, SITE_STYLE, searchIndexOf } from "#/page/index.ts";
import type { Link, NavItem, Site as Shared } from "#/page/index.ts";

import { assetNamesOf } from "./assets.ts";
import { readPages } from "./read-pages.ts";
import type { Flat, Linked } from "./read-pages.ts";
import { assetsOf, hrefIn } from "./resolve.ts";

/** @hime5 agent-visualize.site.site.built */
export interface Built {
  readonly files: readonly (readonly [string, string])[];
  readonly assets: readonly (readonly [string, string])[];
}

/** @hime5 agent-visualize.site.site.index */
const INDEX = "index.html";
/** @hime5 agent-visualize.site.site.passed-count */
const PASSED_COUNT = 1;

/** @hime5 agent-visualize.site.site.number-base */
const NUMBER_BASE = 1;

/** @hime5 agent-visualize.site.site.adjacent-offset */
const ADJACENT_OFFSET = 1;
/** @hime5 agent-visualize.site.site.start-offset */
const START_OFFSET = 0;
/** @hime5 agent-visualize.site.site.last-offset */
const LAST_OFFSET = -1;
/** @hime5 agent-visualize.site.site.unsafe */
const UNSAFE = /[^A-Za-z0-9_-]/gu;

const stripMarkdownExtension = (source: string): string => {
  const lower = Str.toLowerCase(source);
  if (
    Str.endsWith(MARKDOWN_EXTENSION)(lower) &&
    lower !== MARKDOWN_EXTENSION &&
    !Str.endsWith("/.md")(lower)
  ) {
    return Str.slice(START_OFFSET, -MARKDOWN_EXTENSION.length)(source);
  }
  return source;
};

const trimEdgeDashes = (value: string): string => {
  let current = value;
  while (Str.startsWith("-")(current)) {
    current = Str.slice(PASSED_COUNT)(current);
  }
  while (Str.endsWith("-")(current)) {
    current = Str.slice(START_OFFSET, LAST_OFFSET)(current);
  }
  return current;
};

const uniqueName = (name: string, index: number, used: ReadonlySet<string>): string => {
  if (used.has(Str.toLowerCase(`${name}.html`))) {
    return uniqueName(`${name}-${index + NUMBER_BASE}`, index, used);
  }
  return `${name}.html`;
};

const fileNameOf = (source: string, index: number, used: ReadonlySet<string>): string => {
  if (index === START_OFFSET) {
    return INDEX;
  }
  const base = pipe(
    source,
    stripMarkdownExtension,
    Str.replaceAll("\\", "/"),
    Str.split("/"),
    Arr.filter(Str.isNonEmpty),
    Arr.join("-"),
    Str.replaceAll(UNSAFE, ""),
    trimEdgeDashes,
  );
  const name = pipe(
    Option.liftPredicate(base, (value) => value !== "" && value !== "index"),
    Option.getOrElse(() => `page-${index + NUMBER_BASE}`),
  );
  return uniqueName(name, index, used);
};

const flatten = (outline: Outline): readonly Flat[] => {
  const none: ReadonlySet<string> = new Set();
  const [, pages] = Arr.mapAccum(
    placePages(outline),
    none,
    (used, { page: entry, trail }, index): readonly [ReadonlySet<string>, Flat] => {
      const file = fileNameOf(entry.file, index, used);
      return [new Set([...used, Str.toLowerCase(file)]), { entry, file, trail }];
    },
  );
  return pages;
};

const navOf = (
  entries: readonly Listed[],
  fileOf: (source: string) => string,
): readonly NavItem[] =>
  pipe(
    entries,
    Arr.map((entry) => ({
      title: entry.title,
      href: fileOf(entry.file),
      children: navOf(entry.pages ?? [], fileOf),
    })),
  );

/** @hime5 agent-visualize.site.site.site */
interface Site {
  readonly contents: Contents;
  readonly pages: readonly Linked[];
  readonly shared: Shared;
  readonly assets: ReadonlyMap<string, string>;
}

const neighbour = (pages: readonly Linked[], index: number): Option.Option<Link> =>
  pipe(
    Arr.get(pages, index),
    Option.map((other) => ({ title: other.entry.title, href: other.file })),
  );

const pageOf = (site: Site, page: Linked, index: number): string => {
  const resolve = hrefIn(page.links, site.assets);
  const ctx = {
    labels: JAPANESE,
    linkOf: Fn.flow(resolve, Option.some),
    imageOf: resolve,
    idOf: page.headings.idOf,
  };
  return Page({
    site: site.shared,
    title: page.title,
    titleId: page.titleId,
    description: "",
    standalone: index !== START_OFFSET,
    current: page.file,
    trail: page.trail,
    toc: page.headings.toc,
    intro: [],
    body: Blocks(page.body, ctx),
    outro: [],
    prev: neighbour(site.pages, index - ADJACENT_OFFSET),
    next: neighbour(site.pages, index + NUMBER_BASE),
  }).html;
};

/** @hime5 agent-visualize.site.site.search-index */
const SEARCH_INDEX = "search.js";

/** @hime5 agent-visualize.site.site.head */
const HEAD: readonly Html[] = [
  el("link", { rel: "preconnect", href: "https://fonts.googleapis.com" }),
  el("link", { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: true }),
  el("link", { rel: "stylesheet", href: FONTS }),
  el("style", {}, raw(SITE_STYLE)),
  el("script", {}, raw(SITE_SCRIPT)),
];

const siteOf = Effect.fn(function* siteOf(outlineFile: string) {
  const contents = yield* readOutline(outlineFile);
  const flat = flatten(contents.outline);
  const pages = yield* readPages(contents, flat);
  const files: ReadonlyMap<string, string> = new Map(
    pipe(
      pages,
      Arr.map(({ entry, file }) => [entry.file, file] as const),
    ),
  );
  const fileOf = (source: string): string =>
    Option.getOrElse(Option.fromUndefinedOr(files.get(source)), () => "");
  const groups = pipe(
    contents.outline.groups,
    Arr.map((group) => ({
      title: Option.fromUndefinedOr(group.title),
      items: navOf(group.pages, fileOf),
    })),
  );
  const assets = pipe(
    pages,
    Arr.flatMap(({ links }) => assetsOf(links)),
    assetNamesOf,
  );
  const shared: Shared = {
    title: contents.outline.title,
    home: INDEX,
    note: "",
    switches: [],
    groups,
    labels: JAPANESE,
    searchIndex: SEARCH_INDEX,
    head: HEAD,
    themeToggle: false,
  };
  return { contents, pages, shared, assets } satisfies Site;
});

/** @internal */
export const build = Effect.fn(function* build(outlineFile: string) {
  const path = yield* Path.Path;
  const site = yield* siteOf(outlineFile);
  const search = yield* searchIndexOf(
    pipe(
      site.pages,
      Arr.map((page) => ({
        title: page.title,
        place: Arr.join(page.trail, " / "),
        url: page.file,
        text: textOf(page.body),
      })),
    ),
  );
  return {
    files: [
      ...pipe(
        site.pages,
        Arr.map((page, index) => [page.file, pageOf(site, page, index)] as const),
      ),
      [SEARCH_INDEX, search] as const,
    ],
    assets: pipe(
      Arr.fromIterable(site.assets),
      Arr.map(([source, name]) => [name, path.join(site.contents.dir, source)] as const),
    ),
  } satisfies Built;
});
