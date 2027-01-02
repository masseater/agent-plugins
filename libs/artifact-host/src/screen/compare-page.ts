import { shown, together, verbatim } from "@r_masseater/plover";
import {
  ButtonLink,
  Cluster,
  Fullscreen,
  Grid,
  Heading,
  Icon,
  MainRegion,
  Surface,
  Visible,
} from "@r_masseater/plover/ui";
import { Array as Arr, Schema, pipe } from "effect";
import { Html } from "effect/ui/html";
import { ArrowLeft } from "lucide";

import { messages } from "#/messages.ts";
import { ViewArtifact } from "#/view/index.ts";

import { CompareMessage, CompareModel, Pane, SIDE, Sides } from "./compare-panes.ts";
import type {
  CompareDrawn,
  CompareSent,
  CompareState,
  ComparedView,
  Side,
} from "./compare-panes.ts";
import { Missing } from "./controls/index.ts";
import { artifactPath, comparePath } from "./routes.ts";

const { text } = messages;

const Compared = (
  html: Html.H<CompareSent>,
  sides: readonly [readonly [Side, ComparedView], readonly [Side, ComparedView]],
  state: CompareState,
): CompareDrawn => {
  const [[, before], [, after]] = sides;
  const title = text("comparing", {
    before: String(before.revision),
    after: String(after.revision),
  });
  const back = ButtonLink(html, { href: artifactPath(after.slug), variant: "ghost", size: "icon" })
    .attr("aria-label", text("backToPage"))
    .children(Icon(html, { node: ArrowLeft, size: "sm" }));
  const heading = Heading(html, { level: 1, size: "sm" }).children(
    verbatim(after.title),
    " ",
    title,
  );
  const { facing, older, newer } = state;
  const compared = { older: newer, newer: older };
  const panes = pipe(
    sides,
    Arr.map(([side, view]) => Pane(html, view, { side, facing, compared: compared[side] })),
  );
  const wide = Visible(html.div, { from: "sm" }).children(heading);
  const bar = Cluster(html.div, {
    align: "center",
    gap: "sm",
    nowrap: true,
    padding: "xs",
  }).children(back, wide, Sides(html, sides, state));
  return Fullscreen(MainRegion(html)).children(
    Surface(html.header).children(bar),
    Grid(html.div, { columns: 2, gap: "sm" }).children(panes),
  );
};

/** @stability experimental */
export const ComparePage = Html.component({
  name: "ComparePage",
  props: Schema.Struct({ slug: Schema.String, before: Schema.Finite, after: Schema.Finite }),
  model: CompareModel,
  message: CompareMessage,
  queries: {
    before: {
      query: ViewArtifact,
      args: ({ props: { slug, before } }) => ({ slug, version: before }),
    },
    after: {
      query: ViewArtifact,
      args: ({ props: { slug, after } }) => ({ slug, version: after }),
    },
  },
}).make({
  init: () => ({ facing: "newer", older: [], newer: [] }),
  update: {
    Faced: (step, { side }) => step.evolve({ facing: side }),
    Outlined: (step, { side, texts }) => step.evolve({ [side]: texts }),
  },
  view: (html, state) => {
    const { before: earlier, after: later } = html.queries;
    return shown(html, together({ before: earlier, after: later }), (found) => {
      if (found.before === null || found.after === null) {
        const { slug, before, after } = html.props;
        return Missing(html, comparePath(slug, before, after));
      }
      return Compared(
        html,
        [
          [SIDE.older, found.before],
          [SIDE.newer, found.after],
        ],
        state,
      );
    });
  },
});
