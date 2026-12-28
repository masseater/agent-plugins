import { verbatim } from "@r_masseater/plover";
import { Fullscreen, Heading, MainRegion } from "@r_masseater/plover/ui";
import { Predicate } from "effect";
import { Mount } from "effect/ui";

import { WatchViewport } from "./controls/index.ts";
import { ArtifactFrame, FillBelow, ordersFor } from "./frame/index.ts";
import { PageMessage } from "./page-message.ts";
import type { PageDraw } from "./page-message.ts";
import { PlacedComment } from "./placed-comment.ts";
import { TopBar } from "./top-bar.ts";

/** @stability experimental */
export const FrameOf: PageDraw = (html, view, { annotating, shown: opened }) =>
  ArtifactFrame(html, view, {
    orders: ordersFor(view, { annotating, shown: opened, outlining: false, compared: [] }),
    onNews: (heard) => {
      if (Predicate.isTagged(heard, "Kept")) {
        return PageMessage.Kept({ values: heard.values });
      }
      return PageMessage.Heard({ news: heard });
    },
  });

/** @stability experimental */
export const ArtifactScreen: PageDraw = (html, view, state) =>
  Fullscreen(MainRegion(html))
    .onMount(WatchViewport().pipe(Mount.map((viewport) => PageMessage.Resized({ viewport }))))
    .children(
      Heading(html, { level: 1, hidden: true }).children(verbatim(view.title)),
      TopBar(html, view, state),
      html.div.onMount(FillBelow()).children(FrameOf(html, view, state)),
      PlacedComment(html, view, state),
    );
