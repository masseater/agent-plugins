import { place } from "@r_masseater/plover/ui";
import { Effect, Option, Schema, Stream } from "effect";
import { Component, Mount } from "effect/ui";

import type { Rect } from "#/contract/index.ts";

/**
 * @hime5 artifact-host.screen.panel-size.viewport
 * @stability experimental
 */
export const Viewport = Schema.Struct({ width: Schema.Finite, height: Schema.Finite });

/** @hime5 artifact-host.screen.panel-size.seen */
type Seen = typeof Viewport.Type;

/** @hime5 artifact-host.screen.panel-size.phone-width */
const PHONE_WIDTH = 640;

/** @hime5 artifact-host.screen.panel-size.panel-width */
const PANEL_WIDTH = 368;

/** @hime5 artifact-host.screen.panel-size.start */
const START = 0;

const isPhone = ({ width }: Seen): boolean => width > START && width < PHONE_WIDTH;

const widthIn = (viewport: Seen): number => {
  if (isPhone(viewport)) {
    return viewport.width;
  }
  return PANEL_WIDTH;
};

/** @hime5 artifact-host.screen.panel-size.sheet */
type Sheet = Readonly<{
  anchor: typeof Rect.Type;
  side: "top";
  sideOffset: number;
  collisionPadding: number;
}>;

/** @stability experimental */
export const sheetIn = (viewport: Seen): Partial<Sheet> => {
  if (!isPhone(viewport)) {
    return {};
  }
  const { width, height } = viewport;
  return {
    anchor: { x: START, y: height, width, height: START },
    side: "top",
    sideOffset: START,
    collisionPadding: START,
  };
};

/**
 * @hime5 artifact-host.screen.panel-size.fit-panel
 * @stability experimental
 */
export const FitPanel = Mount.makeStream(
  "FitPanel",
  { args: { viewport: Viewport } },
  (node: HTMLElement, _first, changes) =>
    changes.pipe(
      Stream.tap(({ viewport }) =>
        Effect.sync(() => {
          Option.map(Option.fromNullOr(node.parentElement), (popup) => {
            place(popup, { inlineSize: widthIn(viewport) });
          });
        }),
      ),
      Stream.map(() => Component.noop),
    ),
);

const seenNow = (): Seen => {
  const { width, height } = globalThis.visualViewport ?? {
    width: innerWidth,
    height: innerHeight,
  };
  return { width, height };
};

/**
 * @hime5 artifact-host.screen.panel-size.watch-viewport
 * @stability experimental
 */
export const WatchViewport = Mount.makeStream("WatchViewport", {}, (_node: HTMLElement) =>
  Stream.fromEventListener(globalThis.visualViewport ?? globalThis, "resize").pipe(
    Stream.map(seenNow),
    Stream.prepend([seenNow()]),
  ),
);
