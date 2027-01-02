import { Button, Heading, Popover, Stack } from "@r_masseater/plover/ui";
import { Option, Record, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { Align } from "effect/ui/kit/Positioning";

import type { Rect } from "#/contract/index.ts";
import type { LocalizedText } from "#/messages.ts";

import { FitPanel, sheetIn } from "./panel-size.ts";
import type { Viewport } from "./panel-size.ts";

/** @hime5 artifact-host.screen.panel.gap */
const GAP = 6;

const replyTo = <Msg>(
  { _tag: tag }: Readonly<{ _tag: string }>,
  replies: Readonly<Record<string, Msg>>,
): Option.Option<Msg> => pipe(replies, Record.get(tag));

const whenOpen = <Portal, Drawn>(
  portal: Portal | undefined,
  draw: (portal: Portal) => Drawn,
): readonly Drawn[] => pipe(Option.fromUndefinedOr(portal), Option.map(draw), Option.toArray);

type Panel<Msg, Inside extends View.Children<Msg>> = Readonly<{
  open: boolean;
  viewport: typeof Viewport.Type;
  title: LocalizedText;
  onClose: Msg;
  children: Inside;
}>;

type PressedOptions<Msg, Inside extends View.Children<Msg>> = Panel<Msg, Inside> &
  Readonly<{ name: string; face: Face<Msg>; align: Exclude<Align, "center">; onOpen: Msg }>;

type ButtonLook = NonNullable<Parameters<typeof Button>[1]>;

type Face<Msg> = Readonly<{
  variant?: Extract<ButtonLook["variant"], "ghost" | "outline">;
  size?: Extract<ButtonLook["size"], "icon" | "sm">;
  children: View.Children<Msg, never>;
}>;

/** @stability experimental */
export const PressedPanel = <Msg, const Inside extends View.Children<Msg>>(
  html: Html.H<Msg>,
  {
    open,
    name,
    viewport,
    title,
    face,
    align,
    onOpen,
    onClose,
    children,
  }: PressedOptions<Msg, Inside>,
): View.Content<Msg, View.Requirements<Inside>> =>
  Popover(html, {
    key: name,
    props: { open, side: "bottom", align, sideOffset: GAP, ...sheetIn(viewport) },
    onEmit: (event) =>
      pipe(
        replyTo(event, { RequestedOpen: onOpen, RequestedClose: onClose }),
        Option.getOrUndefined,
      ),
    view: (parts) => {
      const press = parts
        .trigger({
          element: Button(html, { variant: face.variant ?? "ghost", size: face.size ?? "sm" }),
        })
        .attr("aria-label", title)
        .children(face.children);
      const heading = parts.title(Heading(html, { level: 2, size: "sm" })).children(title);
      const card = Stack(html.div, { gap: "md" })
        .onMount(FitPanel({ viewport }))
        .children(heading, children);
      const popup = parts.popup(html.div).children(card);
      const shown = whenOpen(parts.portal(html.div), (portal) =>
        portal.children(parts.positioner(html.div).children(popup)),
      );
      return html.div.children(press, shown);
    },
  });

type PlacedOptions<Msg, Inside extends View.Children<Msg>> = Panel<Msg, Inside> &
  Readonly<{ at: typeof Rect.Type }>;

/** @stability experimental */
export const PlacedPanel = <Msg, const Inside extends View.Children<Msg>>(
  html: Html.H<Msg>,
  { open, viewport, title, at, onClose, children }: PlacedOptions<Msg, Inside>,
): View.Content<Msg, View.Requirements<Inside>> =>
  Popover(html, {
    props: {
      open,
      anchor: at,
      side: "bottom",
      align: "start",
      sideOffset: GAP,
      ...sheetIn(viewport),
    },
    onEmit: (event) => pipe(replyTo(event, { RequestedClose: onClose }), Option.getOrUndefined),
    view: (parts) => {
      const name = parts.title(Heading(html, { level: 2, hidden: true })).children(title);
      const card = Stack(html.div, { gap: "sm" })
        .onMount(FitPanel({ viewport }))
        .children(name, children);
      const popup = parts.popup(html.div).children(card);
      return html.div.children(
        whenOpen(parts.portal(html.div), (portal) =>
          portal.children(parts.positioner(html.div).children(popup)),
        ),
      );
    },
  });
