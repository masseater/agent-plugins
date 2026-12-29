import { MutableRef } from "effect";

import { askCards } from "./ask-card.ts";
import type { AskCards } from "./ask-card.ts";
import { bindFields } from "./bound-fields.ts";
import { keptState } from "./kept-state.ts";
import type { KeptState } from "./kept-state.ts";
import { drawingMarks, openFromList } from "./marks.ts";
import { outlining } from "./outline.ts";
import { pointing } from "./pointing.ts";
import { selecting } from "./selecting.ts";
import { onOrders, tell } from "./wire.ts";
import type { Orders } from "./wire.ts";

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

const followOrders = (state: KeptState, cards: AskCards): void => {
  const followers = [drawingMarks(), pointing(), selecting(), outlining(), cards.receive];
  const shown = MutableRef.make("");
  onOrders((orders) => {
    state.receive(orders.state);
    for (const follow of followers) {
      follow(orders);
    }
    if (orders.shown !== shown.current && orders.shown !== "") {
      openFromList(orders);
    }
    MutableRef.set(shown, orders.shown);
  });
};

const start = (): void => {
  const state = keptState((key, value) => {
    tell({ _tag: "StateChanged", key, value });
  });
  const cards = askCards(UNANSWERABLE);
  globalThis.artifactState = {
    get: state.get,
    set: state.set,
    subscribe: state.subscribe,
    renderAsk: cards.render,
  };
  if (parent === globalThis.window) {
    state.receive({});
  }
  document.addEventListener("DOMContentLoaded", () => {
    bindFields(state);
    cards.collect();
    followOrders(state, cards);
  });
};

start();
