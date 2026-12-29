import { Boolean as Bool, MutableRef, Number as Num, Option, Record, pipe } from "effect";

import { rectOf, selectedAnchor } from "./anchor.ts";
import { make, shade } from "./shade.ts";
import { tell } from "./wire.ts";
import type { Orders } from "./wire.ts";

/** @hime5 artifact-host.bridge.selecting.css */
const CSS_TEXT = `
:host { all: initial; position: absolute; inset: 0 auto auto 0; z-index: 2147483647; pointer-events: none; }
button { position: absolute; box-sizing: border-box; block-size: 32px; padding: 0 12px; translate: -50% 0; border: 2px solid Canvas; border-radius: 8px; background: CanvasText; color: Canvas; font: 600 13px/1 system-ui, sans-serif; white-space: nowrap; cursor: pointer; pointer-events: auto; }
button:focus-visible { outline: 3px solid Highlight; outline-offset: 2px; }
`;

/** @hime5 artifact-host.bridge.selecting.own */
const OWN = "data-artifact-own";

/** @hime5 artifact-host.bridge.selecting.gap */
const GAP = 8;

/** @hime5 artifact-host.bridge.selecting.room */
const ROOM = 40;

/** @hime5 artifact-host.bridge.selecting.side */
const SIDE = 64;

/** @hime5 artifact-host.bridge.selecting.middle */
const MIDDLE = 2;

const placed = (
  button: HTMLElement,
  { x, width, top, bottom }: Pick<DOMRect, "bottom" | "top" | "width" | "x">,
): void => {
  const center = pipe(
    x + width / MIDDLE,
    Num.clamp({ minimum: SIDE, maximum: Math.max(innerWidth - SIDE, SIDE) }),
  );
  const isRoomBelow = bottom + GAP + ROOM <= innerHeight;
  const y = Bool.match(isRoomBelow, {
    onTrue: () => bottom + GAP,
    onFalse: () => Math.max(top - ROOM, GAP),
  });
  button.style.left = `${center + scrollX}px`;
  button.style.top = `${y + scrollY}px`;
};

const keepSelection = (event: Event): void => {
  event.preventDefault();
};

const commentButton = (name: string, picked: () => void): HTMLElement => {
  const button = make("button", { type: "button" }, name);
  button.addEventListener("pointerdown", keepSelection);
  button.addEventListener("mousedown", keepSelection);
  button.addEventListener("click", picked);
  return button;
};

const isOwn = ({ target }: Event): boolean =>
  target instanceof Element && target.closest(`[${OWN}]`) !== null;

const watch = (isPressed: MutableRef.MutableRef<boolean>, draw: () => void): void => {
  const press =
    (pressed: boolean) =>
    (event: Event): void => {
      if (!isOwn(event)) {
        MutableRef.set(isPressed, pressed);
        draw();
      }
    };
  const handlers = {
    pointerdown: press(true),
    pointerup: press(false),
    pointercancel: press(false),
    selectionchange: draw,
    scroll: draw,
    resize: draw,
  };
  for (const [name, handle] of Record.toEntries(handlers)) {
    addEventListener(name, handle, { capture: true, passive: true });
  }
};

export const selecting = (): ((orders: Orders) => void) => {
  const host = make("div", { [OWN]: "" });
  const root = shade(host, CSS_TEXT);
  const label = MutableRef.make(Option.none<string>());
  const isPressed = MutableRef.make(false);
  const draw = (): void => {
    const offered = Option.all([label.current, selectedAnchor()]).pipe(
      Option.filter(() => !isPressed.current),
      Option.map(([name, [anchor, line]]) => {
        const button = commentButton(name, () => {
          root.replaceChildren();
          tell({ _tag: "Picked", anchor, rect: rectOf(line) });
        });
        placed(button, line);
        return button;
      }),
    );
    root.replaceChildren(...Option.toArray(offered));
  };
  watch(isPressed, draw);
  return ({ words, canAnswer, annotating }) => {
    const before = label.current;
    const offers = Option.liftPredicate(words.comment, () => canAnswer && !annotating);
    MutableRef.set(label, offers);
    document.documentElement.append(host);
    if (Option.isSome(before) !== Option.isSome(offers)) {
      draw();
    }
  };
};
