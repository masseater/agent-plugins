import { Array as Arr, Option, String as Str, pipe } from "effect";

import { NO_MARKUP, el, optional, raw, renderChild } from "#/document/index.ts";
import type { Child, Html, Labels } from "#/document/index.ts";
import type { TocEntry } from "#/markdown/index.ts";

/** @hime5 agent-visualize.page.layout.link */
export interface Link {
  readonly title: string;
  readonly href: string;
}

/** @hime5 agent-visualize.page.layout.nav-item */
export interface NavItem extends Link {
  readonly children: readonly NavItem[];
}

/** @hime5 agent-visualize.page.layout.nav-group */
export interface NavGroup {
  readonly title: Option.Option<string>;
  readonly items: readonly NavItem[];
}

/** @hime5 agent-visualize.page.layout.site */
export interface Site {
  readonly title: string;
  readonly home: string;
  readonly note: string;
  readonly switches: readonly Link[];
  readonly groups: readonly NavGroup[];
  readonly labels: Labels;
  readonly searchIndex: string;
  readonly head: readonly Html[];
  readonly themeToggle: boolean;
}

/** @hime5 agent-visualize.page.layout.page-props */
export interface PageProps {
  readonly site: Site;
  readonly title: string;
  readonly titleId: Option.Option<string>;
  readonly description: string;
  readonly standalone: boolean;
  readonly current: string;
  readonly trail: readonly string[];
  readonly toc: readonly TocEntry[];
  readonly intro: readonly Html[];
  readonly body: Html;
  readonly outro: readonly Html[];
  readonly prev: Option.Option<Link>;
  readonly next: Option.Option<Link>;
}

/** @hime5 agent-visualize.page.layout.sidebar-id */
const SIDEBAR_ID = "nav:sidebar";
/** @hime5 agent-visualize.page.layout.icon-paths */
const ICON_PATHS = {
  panel: "M4 5h16v14H4z M9 5v14",
  chevron: "M9 6l6 6-6 6",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13z M15.5 15.5L20 20",
  theme: "M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16z M12 4v16",
} as const;
/** @hime5 agent-visualize.page.layout.icon-size */
const ICON_SIZE = 18;
/** @hime5 agent-visualize.page.layout.start-offset */
const START_OFFSET = 0;
/** @hime5 agent-visualize.page.layout.sole-switch */
const SOLE_SWITCH = 1;

const Icon = (name: keyof typeof ICON_PATHS): Html =>
  el(
    "svg",
    {
      class: `icon icon-${name}`,
      viewBox: "0 0 24 24",
      width: ICON_SIZE,
      height: ICON_SIZE,
      "aria-hidden": "true",
    },
    raw(
      `<path d="${ICON_PATHS[name]}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`,
    ),
  );

const NavList = (items: readonly NavItem[], current: string): Html => {
  const entry = (item: NavItem): Html => {
    const here = Option.liftPredicate("page", () => item.href === current);
    const link = el("a", { href: item.href, ...optional("aria-current", here) }, item.title);
    if (Arr.isReadonlyArrayEmpty(item.children)) {
      return el("li", {}, link);
    }
    return el("li", {}, link, NavList(item.children, current));
  };
  return el("ul", {}, pipe(items, Arr.map(entry)));
};

const Switches = ({ title, switches }: Site): Html => {
  if (switches.length <= SOLE_SWITCH) {
    return NO_MARKUP;
  }
  const items = pipe(
    switches,
    Arr.map((link) => el("li", {}, el("a", { href: link.href }, link.title))),
  );
  return el("details", { class: "switches" }, el("summary", {}, title), el("ul", {}, items));
};

const Sidebar = (site: Site, current: string): Html => {
  const section = (group: NavGroup): Html => {
    const heading = Option.match(group.title, {
      onNone: () => NO_MARKUP,
      onSome: (title) => el("h2", {}, title),
    });
    return el("section", { class: "nav-group" }, heading, NavList(group.items, current));
  };
  return el(
    "nav",
    { class: "sidebar", id: SIDEBAR_ID, "aria-label": site.labels.pages },
    Switches(site),
    pipe(site.groups, Arr.map(section)),
  );
};

const crumb = (text: string, index: number): Html => {
  if (index === START_OFFSET) {
    return el("li", {}, text);
  }
  return el("li", {}, Icon("chevron"), text);
};

const Breadcrumb = (trail: readonly string[], label: string): Html => {
  if (Arr.isReadonlyArrayEmpty(trail)) {
    return NO_MARKUP;
  }
  return el("ol", { class: "breadcrumb", "aria-label": label }, pipe(trail, Arr.map(crumb)));
};

const tocItem = (entry: TocEntry): Html =>
  el("li", { class: `toc-l${entry.level}` }, el("a", { href: `#${entry.id}` }, entry.text));

const Toc = (entries: readonly TocEntry[], label: string, compact: boolean): Html => {
  if (Arr.isReadonlyArrayEmpty(entries)) {
    return NO_MARKUP;
  }
  const list = el("ul", {}, pipe(entries, Arr.map(tocItem)));
  if (compact) {
    return el("details", { class: "toc-compact" }, el("summary", {}, label), list);
  }
  return el(
    "nav",
    { class: "toc", "aria-label": label },
    el("p", { class: "toc-label" }, label),
    list,
  );
};

const PagerCard = (link: Option.Option<Link>, label: string, rel: string): Html =>
  Option.match(link, {
    onNone: () => el("span", { class: "pager-gap" }),
    onSome: (found) =>
      el(
        "a",
        { class: `pager-${rel}`, href: found.href, rel },
        el("span", { class: "pager-label" }, label),
        el("span", { class: "pager-title" }, found.title),
      ),
  });

const Pager = ({ site: { labels }, prev, next }: PageProps): Html =>
  el(
    "nav",
    { class: "pager", "aria-label": labels.neighbours },
    PagerCard(prev, labels.previous, "prev"),
    PagerCard(next, labels.next, "next"),
  );

const headOf = ({ site, title, description, current }: PageProps): readonly Html[] => {
  const heading = pipe(
    Option.liftPredicate(site.title, () => current === site.home),
    Option.getOrElse(() => `${title} | ${site.title}`),
  );
  const described = pipe(
    Option.liftPredicate(description, Str.isNonEmpty),
    Option.map((content) => el("meta", { name: "description", content })),
    Option.toArray,
  );
  return [
    el("title", {}, heading),
    ...described,
    el("meta", { name: "claude:viewport-fit-sides", content: "cover" }),
    ...site.head,
  ];
};

const themeToggle = ({ themeToggle: wanted, labels }: Site): Html => {
  if (!wanted) {
    return NO_MARKUP;
  }
  return el(
    "button",
    { type: "button", class: "icon-button theme-toggle", "aria-label": labels.theme },
    Icon("theme"),
  );
};

const topbarOf = (site: Site): Html =>
  el(
    "header",
    { class: "topbar" },
    el(
      "button",
      {
        type: "button",
        class: "icon-button sidebar-toggle",
        "aria-controls": SIDEBAR_ID,
        "aria-expanded": "true",
        "aria-label": site.labels.sidebar,
      },
      Icon("panel"),
    ),
    el("a", { class: "doc-title", href: site.home }, site.title),
    el("span", { class: "doc-note" }, site.note),
    el(
      "button",
      { type: "button", class: "search-open", "aria-label": site.labels.search },
      Icon("search"),
      el("span", {}, site.labels.search),
      el("kbd", {}, "Ctrl K"),
    ),
    themeToggle(site),
  );

const searchDialog = ({ labels, searchIndex }: Site): Html =>
  el(
    "dialog",
    {
      class: "search",
      "aria-label": labels.search,
      "data-index": searchIndex,
      "data-empty": labels.noMatches,
    },
    el("input", { type: "search", "aria-label": labels.search, autocomplete: "off" }),
    el("ul", {}),
  );

const articleOf = (props: PageProps): Html =>
  el(
    "article",
    { class: "article" },
    Breadcrumb(props.trail, props.site.labels.here),
    el("h1", optional("id", props.titleId), props.title),
    props.intro,
    Toc(props.toc, props.site.labels.onThisPage, true),
    el("div", { class: "prose" }, props.body),
    props.outro,
    Pager(props),
  );

const contentOf = (props: PageProps): readonly Html[] => [
  topbarOf(props.site),
  el(
    "div",
    { class: "shell" },
    Sidebar(props.site, props.current),
    el("div", { class: "scrim", "aria-hidden": "true" }),
    el("main", { class: "main" }, articleOf(props)),
    el("aside", { class: "toc-column" }, Toc(props.toc, props.site.labels.onThisPage, false)),
  ),
  searchDialog(props.site),
];

const documentOf = (lang: string, head: readonly Child[], content: readonly Child[]): Html => {
  const viewport = "width=device-width, initial-scale=1, viewport-fit=cover";
  const headElement = el(
    "head",
    {},
    el("meta", { charset: "utf8" }),
    el("meta", { name: "viewport", content: viewport }),
    head,
  );
  return el("html", { lang }, headElement, el("body", {}, content));
};

export const Page = (props: PageProps): Html => {
  const head = headOf(props);
  const content = contentOf(props);
  if (!props.standalone) {
    return raw(pipe([...head, ...content], Arr.map(renderChild), Arr.join("\n")));
  }
  const page = renderChild(documentOf(props.site.labels.lang, head, content));
  return raw(`<!doctype html>\n${page}`);
};
