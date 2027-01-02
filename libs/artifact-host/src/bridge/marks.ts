import { Array as Arr, MutableRef, Number as Num, Option, pipe } from "effect";

import { placeOf, rectOf } from "./anchor.ts";
import { makingIn, shade } from "./shade.ts";
import type { News, Orders, Surface } from "./wire.ts";

/** @hime5 artifact-host.bridge.marks.css */
const CSS_TEXT = `
:host { all: initial; position: absolute; inset: 0 auto auto 0;  z-index: 2147483647; pointer-events: none; }
button { position: absolute; box-sizing: border-box; inline-size: 28px; block-size: 28px; padding: 0; translate: -50% -50%; border: 2px solid Canvas; border-radius: 14px 14px 14px 2px; background: CanvasText; color: Canvas; font: 600 13px/1 system-ui, sans-serif; cursor: pointer; pointer-events: auto; }
button::before { content: ""; position: absolute; inset: -10px; }
button[data-resolved="true"] { background: GrayText; }
button:focus-visible { outline: 3px solid Highlight; outline-offset: 2px; }
`;

/** @hime5 artifact-host.bridge.marks.mark-number-base */
const MARK_NUMBER_BASE = 1;

/** @hime5 artifact-host.bridge.marks.edge */
const EDGE = 20;

/** @hime5 artifact-host.bridge.marks.apart */
const APART = 32;

/** @hime5 artifact-host.bridge.marks.point */
type Point = Pick<DOMRect, "x" | "y">;

const isNear =
  (point: Point) =>
  ({ x, y }: Point): boolean =>
    Math.abs(x - point.x) < APART && Math.abs(y - point.y) < APART;

const freeOf = (taken: readonly Point[], point: Point): Point =>
  pipe(
    taken,
    Arr.findFirst(isNear(point)),
    Option.match({
      onNone: () => point,
      onSome: ({ y }) => freeOf(taken, { x: point.x, y: y + APART }),
    }),
  );

const openedAt = (threadId: string, place: Element): News => ({
  _tag: "Opened",
  threadId,
  rect: rectOf(place.getBoundingClientRect()),
});

type Mark = Orders["marks"][number];

/** @hime5 artifact-host.bridge.marks.drawn */
type Drawn = Readonly<{ button: HTMLElement; point: Point }>;

const markButton = (
  { page, tell }: Surface,
  { threadId, anchor, label, resolved, number }: Mark & Readonly<{ number: string }>,
  taken: readonly Point[],
): Option.Option<Drawn> =>
  pipe(
    placeOf(page, anchor),
    Option.map((place) => {
      const attributes = { type: "button", "aria-label": label, "data-resolved": String(resolved) };
      const button = makingIn(page)("button", attributes, number);
      const { right, top } = place.getBoundingClientRect();
      const x = pipe(right, Num.clamp({ minimum: EDGE, maximum: innerWidth - EDGE }));
      const point = freeOf(taken, { x, y: Math.max(top, EDGE - scrollY) });
      button.style.left = `${point.x + scrollX}px`;
      button.style.top = `${point.y + scrollY}px`;
      button.addEventListener("click", () => {
        tell(openedAt(threadId, place));
      });
      return { button, point };
    }),
  );

const markButtons = (surface: Surface, marks: Orders["marks"]): readonly HTMLElement[] => {
  const points: Point[] = [];
  const buttons: HTMLElement[] = [];
  for (const [index, mark] of marks.entries()) {
    const drawn = markButton(
      surface,
      { ...mark, number: String(index + MARK_NUMBER_BASE) },
      points,
    );
    if (Option.isSome(drawn)) {
      points.push(drawn.value.point);
      buttons.push(drawn.value.button);
    }
  }
  return buttons;
};

/** @hime5 artifact-host.bridge.marks.middle */
const MIDDLE = 2;

export const openingFromList =
  ({ page, tell }: Surface) =>
  ({ marks, shown }: Orders): void => {
    const place = pipe(
      marks,
      Arr.findFirst(({ threadId }) => threadId === shown),
      Option.flatMap(({ anchor }) => placeOf(page, anchor)),
    );
    if (Option.isSome(place)) {
      place.value.scrollIntoView({ block: "center", behavior: "instant" });
      tell(openedAt(shown, place.value));
      return;
    }
    const rect = { x: innerWidth / MIDDLE, y: 0, width: 0, height: 0 };
    tell({ _tag: "Opened", threadId: shown, rect });
  };

/** @hime5 artifact-host.bridge.marks.redraws */
const REDRAWS = ["scroll", "resize", "load"] as const;

export const drawingMarks = (surface: Surface): ((orders: Orders) => void) => {
  const { page } = surface;
  const host = makingIn(page)("div", { "data-artifact-own": "" });
  const root = shade(host, CSS_TEXT);
  const shown = MutableRef.make<Orders["marks"]>([]);
  const draw = (): void => {
    root.replaceChildren(...markButtons(surface, shown.current));
  };
  for (const change of REDRAWS) {
    addEventListener(change, draw, { capture: true, passive: true });
  }
  return ({ annotating, marks }) => {
    MutableRef.set(
      shown,
      pipe(
        marks,
        Arr.filter(() => annotating),
      ),
    );
    page.documentElement.append(host);
    draw();
  };
};
