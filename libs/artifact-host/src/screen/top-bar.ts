import { verbatim } from "@r_masseater/plover";
import { Button, ButtonLink, Cluster, Icon, Surface, Text, Visible } from "@r_masseater/plover/ui";
import { Array as Arr, Option, String as Str, pipe } from "effect";
import { House, MessageSquare } from "lucide";

import { messages } from "#/messages.ts";
import type { LocalizedText } from "#/messages.ts";

import { pressedAs } from "./controls/index.ts";
import { CommentsMenu, ReviewMenu, ShareMenu, TitleMenu } from "./menus.ts";
import { PageMessage } from "./page-message.ts";
import type { PageDraw, PageDrawn, PageHtml, PageShown, PageState } from "./page-message.ts";
import { artifactPath } from "./routes.ts";

const { text } = messages;

const countText = ({ threads }: PageShown): string =>
  String(
    pipe(
      threads,
      Arr.filter(({ resolved }) => !resolved),
      Arr.length,
    ),
  );

const annotateText = (annotating: boolean): LocalizedText => {
  if (annotating) {
    return text("stopCommenting");
  }
  return text("comment");
};

const Annotate: PageDraw = (html, view, { annotating }) => {
  const { look, state } = pressedAs(annotating, "ghost");
  return Button(html, { variant: look, size: "sm", onPress: PageMessage.ToggledAnnotating() })
    .attrs({ "aria-label": annotateText(annotating), "aria-pressed": state })
    .children(Icon(html, { node: MessageSquare, size: "sm" }), verbatim(countText(view)));
};

const Viewer = (html: PageHtml, { viewer, slug }: PageShown): PageDrawn =>
  pipe(
    Option.fromNullOr(viewer),
    Option.match({
      onNone: () =>
        ButtonLink(html, {
          href: `/login?next=${encodeURIComponent(artifactPath(slug))}`,
          variant: "ghost",
          size: "sm",
        }).children(text("signIn")),
      onSome: (email) =>
        Visible(Text(html.span, { size: "sm", quiet: true }), { from: "sm" }).children(
          pipe(email, Str.split("@"), Arr.headNonEmpty, verbatim),
        ),
    }),
  );

const actionsOf = (html: PageHtml, view: PageShown, state: PageState): readonly PageDrawn[] => {
  if (view.role === "viewer") {
    return [Viewer(html, view)];
  }
  return [
    Viewer(html, view),
    Annotate(html, view, state),
    CommentsMenu(html, view, state),
    ReviewMenu(html, view, state),
    ...pipe(
      [ShareMenu(html, view, state)],
      Arr.filter(() => view.role === "owner"),
    ),
  ];
};

/** @stability experimental */
export const TopBar: PageDraw = (html, view, state) => {
  const home = pipe(
    [ButtonLink(html, { href: "/", variant: "ghost", size: "icon" })],
    Arr.filter(() => view.role === "owner"),
    Arr.map((link) =>
      link
        .attr("aria-label", text("allArtifacts"))
        .children(Icon(html, { node: House, size: "sm" })),
    ),
  );
  const start = Cluster(html.div, { align: "center", gap: "xs", nowrap: true }).children(
    home,
    TitleMenu(html, view, state),
  );
  const actions = Cluster(html.div, { align: "center", gap: "xs", nowrap: true }).children(
    actionsOf(html, view, state),
  );
  const bar = Cluster(html.div, {
    justify: "between",
    align: "center",
    nowrap: true,
    padding: "xs",
  });
  return Surface(html.header).children(bar.children(start, actions));
};
