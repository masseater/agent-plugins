import { Predicate } from "effect";

import type { FrameNews, FrameOrders } from "#/contract/index.ts";

/** @hime5 artifact-host.bridge.wire.orders */
export type Orders = typeof FrameOrders.Type;

type News = typeof FrameNews.Type;

export const tell = (news: News): void => {
  parent.postMessage({ artifact: "news", news }, "*");
};

const isOrders = (data: unknown): data is Readonly<{ orders: Orders }> =>
  Predicate.hasProperty(data, "orders");

export const onOrders = (follow: (orders: Orders) => void): void => {
  addEventListener("message", ({ source, data }) => {
    if (source === parent && isOrders(data)) {
      follow(data.orders);
    }
  });
};
