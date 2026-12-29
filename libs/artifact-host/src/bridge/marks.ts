import { Array as Arr, MutableRef, Number as Num, Option, pipe } from "effect";

import { placeOf, rectOf } from "./anchor.ts";
import { make, shade } from "./shade.ts";
import { tell } from "./wire.ts";
import type { Orders } from "./wire.ts";

/** @hime5 artifact-host.bridge.marks.css */
const CSS_TEXT = `
:host { all: initial; position: absolute; inset: 0 auto auto 0;  z-index: 2147483647; pointer-events: none; }
button { position: absolute; box-sizing: border-box; inline-size: 28px; block-size: 28px; padding: 0; translate: -50% -50%; border: 2px solid Canvas; border-radius: 14px 14px 14px 2px; background: CanvasText; color: Canvas; font: 600 13px/1 system-ui, sans-serif; cursor: pointer; pointer-events: auto; }
button::before { content: ""; position: absolute; inset: -10px; }
button[data-resolved="true"] { background: GrayText; }
button:focus-visible { outline: 3px solid Highlight; outline-offset: 2px; }
`;

/** @hime5 artifact-host.bridge.marks.first */
const FIRST = 1;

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

const at = (node: HTMLElement, { x, y }: Point): void => {
  node.style.left = `${x + scrollX}px`;
  node.style.top = `${y + scrollY}px`;
};

const open = (threadId: string, place: Element): void => {
  const rect = rectOf(place.getBoundingClientRect());
  tell({ _tag: "Opened", threadId, rect });
};

type Mark = Orders["marks"][number];

/** @hime5 artifact-host.bridge.marks.drawn */
type Drawn = Readonly<{ button: HTMLElement; point: Point }>;

const markButton = (
  taken: readonly Point[],
  { threadId, anchor, label, resolved }: Mark,
  number: number,
): Option.Option<Drawn> =>
  pipe(
    placeOf(anchor),
    Option.map((place) => {
      const attributes = { type: "button", "aria-label": label, "data-resolved": String(resolved) };
      const button = make("button", attributes, String(number + FIRST));
      const { right, top } = place.getBoundingClientRect();
      const x = pipe(right, Num.clamp({ minimum: EDGE, maximum: innerWidth - EDGE }));
      const point = freeOf(taken, { x, y: Math.max(top, EDGE - scrollY) });
      at(button, point);
      button.addEventListener("click", () => {
        open(threadId, place);
      });
      return { button, point };
    }),
  );

const markButtons = (marks: Orders["marks"]): readonly HTMLElement[] => {
  const points: Point[] = [];
  const buttons: HTMLElement[] = [];
  for (const [number, mark] of marks.entries()) {
    const drawn = markButton(points, mark, number);
    if (Option.isSome(drawn)) {
      points.push(drawn.value.point);
      buttons.push(drawn.value.button);
    }
  }
  return buttons;
};

/** @hime5 artifact-host.bridge.marks.middle */
const MIDDLE = 2;

export const openFromList = ({ marks, shown }: Orders): void => {
  const place = pipe(
    marks,
    Arr.findFirst(({ threadId }) => threadId === shown),
    Option.flatMap(({ anchor }) => placeOf(anchor)),
  );
  if (Option.isSome(place)) {
    place.value.scrollIntoView({ block: "center", behavior: "instant" });
    open(shown, place.value);
    return;
  }
  const rect = { x: innerWidth / MIDDLE, y: 0, width: 0, height: 0 };
  tell({ _tag: "Opened", threadId: shown, rect });
};

/** @hime5 artifact-host.bridge.marks.redraws */
const REDRAWS = ["scroll", "resize", "load"] as const;

export const drawingMarks = (): ((orders: Orders) => void) => {
  const host = make("div", { "data-artifact-own": "" });
  const root = shade(host, CSS_TEXT);
  const shown = MutableRef.make<Orders["marks"]>([]);
  const draw = (): void => {
    root.replaceChildren(...markButtons(shown.current));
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
    document.documentElement.append(host);
    draw();
  };
};
