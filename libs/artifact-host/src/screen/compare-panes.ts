import { Button, Cluster, Text, Visible } from "@r_masseater/plover/ui";
import { Array as Arr, Predicate, Schema, pipe } from "effect";
import { Component, UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { messages } from "#/messages.ts";
import type { LocalizedText } from "#/messages.ts";
import type { ArtifactView } from "#/view/index.ts";

import { pressedAs } from "./controls/index.ts";
import { ArtifactFrame, FillBelow, ordersFor } from "./frame/index.ts";

const { text } = messages;

/** @stability experimental */
export type CompareDrawn = View.Content<CompareSent>;

/** @hime5 artifact-host.screen.compare-panes.side-name */
const SideName = Schema.Literals(["before", "after"]);

/** @stability experimental */
export type Side = typeof SideName.Type;

/** @stability experimental */
export type ComparedView = typeof ArtifactView.Type;

/** @hime5 artifact-host.screen.compare-panes.texts */
const Texts = Schema.Array(Schema.String);

/**
 * @hime5 artifact-host.screen.compare-panes.model
 * @stability experimental
 */
export const CompareModel = Schema.Struct({ facing: SideName, before: Texts, after: Texts });

/**
 * @hime5 artifact-host.screen.compare-panes.message
 * @stability experimental
 */
export const CompareMessage = UiSchema.TaggedEnum({
  Faced: { side: SideName },
  Outlined: { side: SideName, texts: Texts },
});

/**
 * @hime5 artifact-host.screen.compare-panes.sent
 * @stability experimental
 */
export type CompareSent = typeof CompareMessage.Type;

/** @stability experimental */
export type CompareState = typeof CompareModel.Type;

/** @hime5 artifact-host.screen.compare-panes.other */
const OTHER: Readonly<Record<Side, Side>> = { before: "after", after: "before" };

/** @hime5 artifact-host.screen.compare-panes.still */
const STILL = { annotating: false, shown: "", outlining: true };

const onPhone = (facing: boolean): Parameters<typeof Visible>[1] => {
  if (facing) {
    return {};
  }
  return { from: "sm" };
};

const labelOf = (view: ComparedView): LocalizedText =>
  text("version", { number: String(view.revision) });

/** @stability experimental */
export const Pane = (
  html: Html.H<CompareSent>,
  view: ComparedView,
  { side, state }: Readonly<{ side: Side; state: CompareState }>,
): View.Content<CompareSent> => {
  const label = labelOf(view);
  const frame = ArtifactFrame(html, view, {
    orders: ordersFor(view, { ...STILL, compared: state[OTHER[side]] }),
    onNews: (heard) => {
      if (Predicate.isTagged(heard, "Outlined")) {
        return CompareMessage.Outlined({ side, texts: heard.texts });
      }
      return Component.noop;
    },
  });
  const name = Visible(Text(html.p, { bold: true, align: "center" }), { from: "sm" });
  return Visible(html.section, onPhone(state.facing === side))
    .key(side)
    .attr("aria-label", label)
    .children(name.children(label), html.div.onMount(FillBelow()).children(frame));
};

/** @stability experimental */
export const Sides = (
  html: Html.H<CompareSent>,
  sides: readonly (readonly [Side, ComparedView])[],
  { facing }: CompareState,
): View.Content<CompareSent> => {
  const choices = pipe(
    sides,
    Arr.map(([side, view]) => {
      const { look, state } = pressedAs(side === facing, "outline");
      return Button(html, { size: "sm", variant: look, onPress: CompareMessage.Faced({ side }) })
        .key(side)
        .attr("aria-pressed", state)
        .children(labelOf(view));
    }),
  );
  return Visible(Cluster(html.div, { gap: "xs", nowrap: true }), { until: "sm" }).children(choices);
};
