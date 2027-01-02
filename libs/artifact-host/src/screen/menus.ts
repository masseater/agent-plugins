import { verbatim } from "@r_masseater/plover";
import { Icon, Text } from "@r_masseater/plover/ui";
import { Array as Arr, pipe } from "effect";
import { ChevronDown, List as ListIcon } from "lucide";

import { messages } from "#/messages.ts";

import { CommentList } from "./comment/index.ts";
import { PressedPanel } from "./controls/index.ts";
import { PageMessage, Panel } from "./page-message.ts";
import type { PageDraw, PageSent, PageState } from "./page-message.ts";
import { ReviewForm, ShareForm, TitlePanel } from "./panels/index.ts";

const { text } = messages;

const panelFor = (
  panel: PageState["panel"],
  { panel: current, viewport }: PageState,
): Readonly<{
  open: boolean;
  name: string;
  viewport: PageState["viewport"];
  onOpen: PageSent;
  onClose: PageSent;
}> => ({
  open: panel === current,
  name: panel,
  viewport,
  onOpen: PageMessage.Opened({ panel }),
  onClose: PageMessage.Opened({ panel: Panel.enums.none }),
});

/** @stability experimental */
export const TitleMenu: PageDraw = (html, view, state) => {
  const label = [
    Text(html.span, { truncate: true, bold: true }).children(verbatim(view.title)),
    ...pipe(
      [text("version", { number: String(view.revision) })],
      Arr.filter(() => view.revision !== view.latestRevision),
      Arr.map((version) => Text(html.span, { quiet: true, truncate: true }).children(version)),
    ),
    Icon(html, { node: ChevronDown, size: "sm" }),
  ];
  return PressedPanel(html, {
    ...panelFor(Panel.enums.title, state),
    title: text("titleMenu"),
    align: "start",
    face: { children: label },
    children: [TitlePanel(html, { props: view })],
  });
};

/** @stability experimental */
export const CommentsMenu: PageDraw = (html, { threads, timeZone }, state) =>
  PressedPanel(html, {
    ...panelFor(Panel.enums.comments, state),
    title: text("allComments"),
    align: "end",
    face: { size: "icon", children: [Icon(html, { node: ListIcon, size: "sm" })] },
    children: [
      CommentList(html, {
        threads,
        timeZone,
        onChoose: (threadId) => PageMessage.ChoseThread({ threadId }),
      }),
    ],
  });

/** @stability experimental */
export const ReviewMenu: PageDraw = (html, view, state) =>
  PressedPanel(html, {
    ...panelFor(Panel.enums.review, state),
    title: text("review"),
    align: "end",
    face: {
      variant: "outline",
      children: [Text(html.span, { truncate: true }).children(text("review"))],
    },
    children: [
      ReviewForm(html, {
        props: view,
        onEmit: { Done: () => PageMessage.Opened({ panel: Panel.enums.none }) },
      }),
    ],
  });

/** @stability experimental */
export const ShareMenu: PageDraw = (html, view, state) =>
  PressedPanel(html, {
    ...panelFor(Panel.enums.share, state),
    title: text("share"),
    align: "end",
    face: {
      variant: "outline",
      children: [Text(html.span, { truncate: true }).children(text("share"))],
    },
    children: [ShareForm(html, { props: view })],
  });
