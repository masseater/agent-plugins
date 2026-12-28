import { it } from "@effect/vitest";
import { Array as Arr, Effect, Option, pipe, Record as Rec, Schema, String as Str } from "effect";
import type { Element, Root } from "hast";
import { fromHtml } from "hast-util-from-html";
import { select, selectAll } from "hast-util-select";
import { toString as textOf } from "mdast-util-to-string";
import { expect } from "vite-plus/test";

import type { Book } from "./book.ts";
import { skillSite } from "./site.ts";
import type { SiteFile } from "./site.ts";
import { readSkill } from "./skill.ts";
import type { Skill } from "./skill.ts";

/** @hime5 agent-visualize.skill-site.site.test.setup */
const SETUP = pipe(
  [
    "---",
    "name: server-setup",
    "description: Create the router.",
    "metadata:",
    "  type: core",
    "  library_version: '11.32.0'",
    "---",
    "",
    "# Server setup",
    "",
    "Start here.",
  ],
  Arr.join("\n"),
);

/** @hime5 agent-visualize.skill-site.site.test.auth */
const AUTH = pipe(
  [
    "---",
    "name: auth",
    "description: Implement JWT authentication. Use when protecting procedures.",
    "metadata:",
    "  type: composition",
    "  library_version: '11.32.0'",
    "requires:",
    "  - server-setup",
    "sources:",
    "  - trpc/trpc:www/docs/server/authorization.md",
    "  - trpc/trpc:www/docs/**/*.md",
    "---",
    "",
    "# Authorization",
    "",
    "See [setup](../server-setup/SKILL.md) and [CORS](references/client-cors.md#headers).",
    "",
    "Run [the check](scripts/check.sh), then read [the spec](../_artifacts/skill_spec.md#why) and the [README](../../README.md).",
    "",
    "## Create context",
    "",
    "```ts",
    "const a = 1",
    "```",
    "",
    "### Cookies",
    "",
    "## Common Mistakes",
    "",
    "### CRITICAL: Throwing in createContext",
    "",
    "Do not.",
  ],
  Arr.join("\n"),
);

/** @hime5 agent-visualize.skill-site.site.test.cors */
const CORS = "# Client CORS\n\n## Headers\n\nSet them.\n";

const authSkill = (): Effect.Effect<Skill, Schema.SchemaError | Error> =>
  readSkill({
    name: "auth",
    text: AUTH,
    references: [{ file: "references/client-cors.md", text: CORS }],
  });

/** @hime5 agent-visualize.skill-site.site.test.book */
const book = Effect.gen(function* makeBook() {
  const setup = yield* readSkill({ name: "server-setup", text: SETUP, references: [] });
  const auth = yield* authSkill();
  const value: Book = {
    name: "@trpc/server",
    version: "11.32.0",
    description: "The server of tRPC.",
    repository: Option.some("https://github.com/trpc/trpc"),
    directory: Option.some("packages/server"),
    skills: [setup, auth],
  };
  return value;
});

/** @hime5 agent-visualize.skill-site.site.test.auth-page */
const AUTH_PAGE = "@trpc/server/auth/index.html";

const build = (
  options: { readonly landing?: boolean } = {},
): Effect.Effect<readonly SiteFile[], Schema.SchemaError | Error> =>
  Effect.gen(function* built() {
    const value = yield* book;
    return yield* skillSite({
      books: [value],
      landing: options.landing ?? true,
    });
  });

const contentAt =
  (files: readonly SiteFile[]) =>
  (path: string): string =>
    pipe(
      files,
      Arr.findFirst((file) => file.path === path),
      Option.map((file) => file.content),
      Option.getOrElse(() => ""),
    );

const page =
  (files: readonly SiteFile[]) =>
  (path: string): Root =>
    fromHtml(contentAt(files)(path));

const textsOf =
  (tree: Root) =>
  (selector: string): readonly string[] =>
    pipe(
      selectAll(selector, tree),
      Arr.map((node) => textOf(node)),
    );

const hrefOf = (node: Element): Option.Option<string> =>
  pipe(Rec.get({ ...node.properties }, "href"), Option.map(String));

const hrefsOf =
  (tree: Root) =>
  (selector: string): readonly string[] =>
    pipe(selectAll(selector, tree), Arr.map(hrefOf), Arr.getSomes);

const pathsOf = (files: readonly SiteFile[]): readonly string[] =>
  pipe(
    files,
    Arr.map((file) => file.path),
    Arr.sortBy(Str.Order),
  );

/** @hime5 agent-visualize.skill-site.site.test.index-entry-schema */
const IndexEntry = Schema.Struct({
  title: Schema.String,
  place: Schema.String,
  url: Schema.String,
  text: Schema.String,
});

const decodeIndex = Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Array(IndexEntry)));

const indexJson = (script: string): string =>
  pipe(script, Str.replace("globalThis.agentVisualizeSearch = ", ""), Str.replace(";\n", ""));

/** @hime5 agent-visualize.skill-site.site.test.source-items */
const SOURCE_ITEMS = 2;

/** @hime5 agent-visualize.skill-site.site.test.linked-sources */
const LINKED_SOURCES = 1;

it.effect("writes a page per overview, skill and reference, plus raw files and assets", () =>
  Effect.gen(function* paths() {
    const files = yield* build();

    expect(pathsOf(files)).toStrictEqual([
      "@trpc/server/auth.md",
      "@trpc/server/auth/index.html",
      "@trpc/server/auth/references/client-cors.md",
      "@trpc/server/auth/references/client-cors/index.html",
      "@trpc/server/index.html",
      "@trpc/server/server-setup.md",
      "@trpc/server/server-setup/index.html",
      "_agent-visualize/search.js",
      "_agent-visualize/site.css",
      "_agent-visualize/site.js",
      "index.html",
    ]);
  }),
);

it.effect("serves the SKILL.md the agent reads unchanged next to the page", () =>
  Effect.gen(function* raw() {
    const files = yield* build();

    expect(contentAt(files)("@trpc/server/auth.md")).toBe(AUTH);
  }),
);

it.effect("shows the title, the description as the lead and the Intent fields as chips", () =>
  Effect.gen(function* head() {
    const files = yield* build();
    const tree = page(files)(AUTH_PAGE);

    expect(textOf(select("main h1", tree))).toBe("Authorization");
    expect(textOf(select("main .lead", tree))).toBe(
      "Implement JWT authentication. Use when protecting procedures.",
    );
    expect(textsOf(tree)("main .chips span")).toStrictEqual(["composition", "v11.32.0"]);
    expect(select("main .chips a[href='/@trpc/server/auth.md']", tree)).toBeDefined();
  }),
);

it.effect("links the skills it requires under Read first", () =>
  Effect.gen(function* need() {
    const files = yield* build();
    const tree = page(files)(AUTH_PAGE);

    expect(textOf(select("main .need strong", tree))).toBe("Read first");
    expect(select("main .need a[href='/@trpc/server/server-setup/']", tree)).toBeDefined();
  }),
);

it.effect("rewrites links between skill files and to references", () =>
  Effect.gen(function* links() {
    const files = yield* build();
    const tree = page(files)(AUTH_PAGE);
    const reference = "main .prose a[href='/@trpc/server/auth/references/client-cors/#headers']";

    expect(select("main .prose a[href='/@trpc/server/server-setup/']", tree)).toBeDefined();
    expect(select(reference, tree)).toBeDefined();
  }),
);

/** @hime5 agent-visualize.skill-site.site.test.odd-names */
const ODD_NAMES = pipe(
  [
    "---",
    "name: odd",
    "description: Odd names.",
    "requires: ['@other/kit#auth', auth]",
    "---",
    "",
    "Before the heading.",
    "",
    "# Part",
    "",
    "[page](references/C%23%20%E5%9B%B3.md) [sibling](../../../other/README.md) [root](/LICENSE)",
  ],
  Arr.join("\n"),
);

it.effect("links files by their decoded names and from their place in the repository", () =>
  Effect.gen(function* odd() {
    const value = yield* book;
    const skill = yield* readSkill({
      name: "odd",
      text: ODD_NAMES,
      references: [{ file: "references/C# 図.md", text: "# C\n" }],
    });
    const files = yield* skillSite({
      books: [{ ...value, skills: [...value.skills, skill] }],
      landing: true,
    });
    const tree = page(files)("@trpc/server/odd/index.html");

    expect(hrefsOf(tree)("main .prose a")).toStrictEqual([
      "/@trpc/server/odd/references/C%23%20%E5%9B%B3/",
      "https://github.com/trpc/trpc/blob/HEAD/packages/other/README.md",
      "https://github.com/trpc/trpc/blob/HEAD/LICENSE",
    ]);
    expect(textsOf(tree)("main .need code")).toStrictEqual(["@other/kit#auth"]);
    expect(textsOf(tree)("main .need a")).toStrictEqual(["auth"]);
    expect(textsOf(tree)("main h1")).toStrictEqual(["odd", "Part"]);
  }),
);

it.effect("refuses two pages for one file", () =>
  Effect.gen(function* twice() {
    const value = yield* book;
    const failure = yield* skillSite({ books: [value, value], landing: true }).pipe(Effect.flip);

    expect(failure).toMatchObject({ _tag: "SamePathError" });
  }),
);

it.effect("lists the headings of the page and marks the current skill in the sidebar", () =>
  Effect.gen(function* navigation() {
    const files = yield* build();
    const tree = page(files)(AUTH_PAGE);

    expect(textsOf(tree)(".toc-column .toc a")).toStrictEqual([
      "Create context",
      "Cookies",
      "Common Mistakes",
      "CRITICAL: Throwing in createContext",
    ]);
    expect(textOf(select(".sidebar a[aria-current='page']", tree))).toBe("auth");
    expect(textsOf(tree)(".sidebar h2")).toStrictEqual(["core", "composition"]);
  }),
);

it.effect("links each source file in its repository and leaves globs as text", () =>
  Effect.gen(function* sources() {
    const files = yield* build();
    const tree = page(files)(AUTH_PAGE);
    const linked =
      ".sources a[href='https://github.com/trpc/trpc/blob/HEAD/www/docs/server/authorization.md']";

    expect(select(linked, tree)).toBeDefined();
    expect(selectAll(".sources li", tree)).toHaveLength(SOURCE_ITEMS);
    expect(selectAll(".sources a", tree)).toHaveLength(LINKED_SOURCES);
  }),
);

it.effect("links the previous and next skill in reading order", () =>
  Effect.gen(function* pager() {
    const files = yield* build();
    const auth = page(files)(AUTH_PAGE);
    const setup = page(files)("@trpc/server/server-setup/index.html");

    expect(select(".pager .pager-prev[href='/@trpc/server/server-setup/']", auth)).toBeDefined();
    expect(select(".pager .pager-next", auth)).toBeUndefined();
    expect(select(".pager .pager-next[href='/@trpc/server/auth/']", setup)).toBeDefined();
  }),
);

it.effect("shows the entry skills first and the other skills by group on the book overview", () =>
  Effect.gen(function* overview() {
    const files = yield* build();
    const tree = page(files)("@trpc/server/index.html");

    expect(textOf(select("main h1", tree))).toBe("@trpc/server");
    expect(textOf(select("main .lead", tree))).toBe("The server of tRPC.");
    expect(textsOf(tree)("main h2")).toStrictEqual(["Start here", "composition"]);
    expect(hrefsOf(tree)("main .rows a")).toStrictEqual([
      "/@trpc/server/server-setup/",
      "/@trpc/server/auth/",
    ]);
  }),
);

/** @hime5 agent-visualize.skill-site.site.test.script-scheme */
const SCRIPT_SCHEME = Arr.join(["java", "script:"], "");

it.effect("drops the target of a link that can run script and points images at the raw file", () =>
  Effect.gen(function* unsafe() {
    const value = yield* book;
    const text = `---\nname: odd\ndescription: Odd.\n---\n\n[x](${SCRIPT_SCHEME}alert(1)) [y](data:text/html,hi) [z](https://example.com)\n\n![shot](./shot.png)\n`;
    const skill = yield* readSkill({ name: "odd", text, references: [] });
    const files = yield* skillSite({ books: [{ ...value, skills: [skill] }], landing: true });
    const tree = page(files)("@trpc/server/odd/index.html");
    const image =
      "main .prose img[src='https://github.com/trpc/trpc/raw/HEAD/packages/server/skills/odd/shot.png']";

    expect(textOf(select("main .prose", tree))).toContain("x y z");
    expect(hrefsOf(tree)("main .prose a")).toStrictEqual(["https://example.com"]);
    expect(select(image, tree)).toBeDefined();
  }),
);

it.effect("switches between the packages and lists them on the landing page", () =>
  Effect.gen(function* switches() {
    const value = yield* book;
    const books = [value, { ...value, name: "@trpc/client" }];
    const files = yield* skillSite({ books, landing: true });
    const both = ["/@trpc/server/", "/@trpc/client/"];

    expect(hrefsOf(page(files)(AUTH_PAGE))(".switches a")).toStrictEqual(both);
    expect(hrefsOf(page(files)("index.html"))("main .rows a")).toStrictEqual(both);
  }),
);

it.effect("indexes every page for search with its title, headings and url", () =>
  Effect.gen(function* search() {
    const files = yield* build();
    const entries = yield* decodeIndex(indexJson(contentAt(files)("_agent-visualize/search.js")));
    const auth = pipe(
      entries,
      Arr.findFirst((entry) => entry.url === "/@trpc/server/auth/"),
    );
    const urls = pipe(
      entries,
      Arr.map((entry) => entry.url),
    );
    const labels = pipe(
      auth,
      Option.map((entry) => [entry.title, entry.place]),
    );
    const mentions = pipe(
      auth,
      Option.map((entry) => Str.includes("Create context")(entry.text)),
    );

    expect(labels).toStrictEqual(Option.some(["Authorization", "@trpc/server / auth"]));
    expect(mentions).toStrictEqual(Option.some(true));
    expect(urls).toContain("/@trpc/server/auth/references/client-cors/");
  }),
);

it.effect("sends the root to the book when there is only one", () =>
  Effect.gen(function* landing() {
    const files = yield* build();
    const tree = page(files)("index.html");
    const refresh = "meta[http-equiv='refresh'][content='0;url=/@trpc/server/']";

    expect(select(refresh, tree)).toBeDefined();
  }),
);

it.effect(
  "links files that are not pages to the same repository, under the package directory",
  () =>
    Effect.gen(function* repositoryFiles() {
      const files = yield* build();
      const tree = page(files)(AUTH_PAGE);
      const root = "https://github.com/trpc/trpc/blob/HEAD/packages/server";

      expect(hrefsOf(tree)("main .prose a")).toStrictEqual([
        "/@trpc/server/server-setup/",
        "/@trpc/server/auth/references/client-cors/#headers",
        `${root}/skills/auth/scripts/check.sh`,
        `${root}/skills/_artifacts/skill_spec.md#why`,
        `${root}/README.md`,
      ]);
    }),
);

it.effect("leaves out the landing page when the site lives inside another site", () =>
  Effect.gen(function* withoutLanding() {
    const files = yield* build({ landing: false });

    expect(pathsOf(files)).not.toContain("index.html");
    expect(pathsOf(files)).toContain("@trpc/server/index.html");
  }),
);

it.effect(
  "titles a package page with its name once and a skill page with the skill and the package",
  () =>
    Effect.gen(function* titles() {
      const files = yield* build();
      const titleOf = (path: string): string => textOf(select("title", page(files)(path)));

      expect(titleOf("@trpc/server/index.html")).toBe("@trpc/server");
      expect(titleOf(AUTH_PAGE)).toBe("Authorization | @trpc/server");
    }),
);
