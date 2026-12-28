import { page, pages, verbatim } from "@r_masseater/plover";
import { Heading, Main, Text } from "@r_masseater/plover/ui";
import { Option } from "effect";

import { messages } from "#/messages.ts";
import type { LocalizedText } from "#/messages.ts";
import { ArtifactPage, ArtifactRoute, ComparePage, KeysPage, ShelfPage } from "#/screen/index.ts";
import { theme } from "#/theme.ts";

/** @hime5 artifact-host.app.site */
const SITE = { name: "Artifacts" } as const;

const { text } = messages;

/** @hime5 artifact-host.app.bare */
const BARE = "0";

const isBare = ({ chrome }: Readonly<{ chrome?: string | undefined }>): boolean => chrome === BARE;

const artifactHead = (slug: string): Readonly<Record<"description" | "title", LocalizedText>> => ({
  title: verbatim(slug),
  description: text("artifactDescription"),
});

/**
 * @hime5 artifact-host.app.app
 * @stability experimental
 */
export const app = pages(ArtifactRoute, {
  pages: {
    Shelf: page(ShelfPage, {
      head: () => ({ title: verbatim(SITE.name), description: text("shelfDescription") }),
    }),
    Latest: page(ArtifactPage, {
      props: ({ params: { slug }, search }) => ({
        slug,
        version: Option.getOrNull(Option.none()),
        bare: isBare(search),
      }),
      key: ({ params: { slug } }) => slug,
      head: ({ params: { slug } }) => artifactHead(slug),
    }),
    Version: page(ArtifactPage, {
      props: ({ params, search }) => ({ ...params, bare: isBare(search) }),
      key: ({ params: { slug, version } }) => `${slug}/${version}`,
      head: ({ params: { slug } }) => artifactHead(slug),
    }),
    Compared: page(ComparePage, {
      props: ({ params }) => params,
      key: ({ params: { slug, before, after } }) => `${slug}/${before}/${after}`,
      head: ({ params: { slug } }) => artifactHead(slug),
    }),
    Keys: page(KeysPage, {
      head: () => ({ title: text("keys"), description: text("keysDescription") }),
    }),
  },
  notFound: {
    head: () => ({ title: text("notFound"), description: text("notFoundDescription") }),
    view: (html) =>
      Main(html, { width: "sm", padding: "lg" }).children(
        Heading(html, { level: 1 }).children(text("notFound")),
        Text(html.p, { quiet: true }).children(text("notFoundDescription")),
      ),
  },
  site: SITE,
  theme,
  i18n: messages,
  visibility: "private",
  csp: { frame: ["'self'"] },
});
