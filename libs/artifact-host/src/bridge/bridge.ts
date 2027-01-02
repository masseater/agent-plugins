import { Effect, MutableRef } from "effect";

import { askCards } from "./ask-card.ts";
import type { AskCards } from "./ask-card.ts";
import { bindingFields } from "./bound-fields.ts";
import { keptState } from "./kept-state.ts";
import type { KeptState } from "./kept-state.ts";
import { drawingMarks, openingFromList } from "./marks.ts";
import { outlining } from "./outline.ts";
import { pointing } from "./pointing.ts";
import { selecting } from "./selecting.ts";
import { viewerLine } from "./wire.ts";
import type { Orders, Surface } from "./wire.ts";

declare global {
  var artifactState: Pick<KeptState, "get" | "set" | "subscribe"> &
    Readonly<{ renderAsk: AskCards["render"] }>;
}

/** @hime5 artifact-host.bridge.unanswerable */
const UNANSWERABLE: Orders = {
  words: { freeText: "", send: "", comment: "" },
  state: {},
  answers: [],
  canAnswer: false,
  annotating: false,
  marks: [],
  shown: "",
  outlining: false,
  compared: [],
};

const followersOf = (
  surface: Surface,
  state: KeptState,
  asked: AskCards,
): ((orders: Orders) => void) => {
  const followers = [
    drawingMarks(surface),
    pointing(surface),
    selecting(surface),
    outlining(surface),
    asked.receive,
  ];
  const openFromList = openingFromList(surface);
  const shown = MutableRef.make("");
  return (orders) => {
    state.receive(orders.state);
    for (const follow of followers) {
      follow(orders);
    }
    if (orders.shown !== shown.current && orders.shown !== "") {
      openFromList(orders);
    }
    MutableRef.set(shown, orders.shown);
  };
};

/** @hime5 artifact-host.bridge.viewer */
const viewer = viewerLine(document, parent !== globalThis.window);

/** @hime5 artifact-host.bridge.kept */
const kept = keptState((key, value) => {
  viewer.tell({ _tag: "StateChanged", key, value });
});

/** @hime5 artifact-host.bridge.cards */
const cards = askCards(viewer, UNANSWERABLE);

globalThis.artifactState = {
  get: kept.get,
  set: kept.set,
  subscribe: kept.subscribe,
  renderAsk: cards.render,
};

if (parent === globalThis.window) {
  kept.receive({});
}

document.addEventListener("DOMContentLoaded", () => {
  bindingFields(document, kept)();
  cards.collect();
  viewer.onOrders(followersOf(viewer, kept, cards)).pipe(Effect.runFork);
});
