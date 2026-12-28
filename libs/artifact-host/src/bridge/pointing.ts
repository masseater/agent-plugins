import { MutableRef, Option, Record, pipe } from "effect";

import { elementAnchor, rectOf, selectedAnchor } from "./anchor.ts";
import { make } from "./shade.ts";
import { tell } from "./wire.ts";
import type { Orders } from "./wire.ts";

/** @hime5 artifact-host.bridge.pointing.css */
const CSS_TEXT = `
html, html * { cursor: crosshair !important; }
[data-artifact-aim] { outline: 2px solid Highlight !important; outline-offset: 2px !important; }
`;

/** @hime5 artifact-host.bridge.pointing.aim */
const AIM = "data-artifact-aim";

/** @hime5 artifact-host.bridge.pointing.mark-host */
const OWN = "data-artifact-own";

const aimedAt = ({ target }: Event): Option.Option<Element> =>
  Option.liftPredicate((it: unknown): it is Element => it instanceof Element)(target).pipe(
    Option.filter((element) => element.closest(`[${OWN}]`) === null),
  );

const pick = (element: Element): void => {
  const [anchor, rect] = pipe(
    selectedAnchor(),
    Option.getOrElse(() => [elementAnchor(element), element.getBoundingClientRect()] as const),
  );
  tell({ _tag: "Picked", anchor, rect: rectOf(rect) });
};

const unaim = (): void => {
  for (const element of document.querySelectorAll(`[${AIM}]`)) {
    element.removeAttribute(AIM);
  }
};

const pickInstead = (event: Event): void => {
  const aimed = aimedAt(event);
  if (Option.isSome(aimed)) {
    event.preventDefault();
    event.stopImmediatePropagation();
    pick(aimed.value);
  }
};

/** @hime5 artifact-host.bridge.pointing.handlers */
const HANDLERS: Readonly<Record<string, (event: Event) => void>> = {
  click: pickInstead,
  pointerover: (event) => {
    unaim();
    Option.map(aimedAt(event), (element) => {
      element.setAttribute(AIM, "");
    });
  },
  keydown: (event) => {
    if (event instanceof KeyboardEvent && event.key === "Enter") {
      pickInstead(event);
    }
  },
};

export const pointing = (): ((orders: Orders) => void) => {
  const annotates = MutableRef.make(false);
  const sheet = make("style", {}, CSS_TEXT);
  for (const [name, handle] of Record.toEntries(HANDLERS)) {
    addEventListener(
      name,
      (event) => {
        if (annotates.current) {
          handle(event);
        }
      },
      true,
    );
  }
  addEventListener("keydown", ({ key }) => {
    if (key === "Escape") {
      tell({ _tag: "Left" });
    }
  });
  return ({ annotating }) => {
    if (annotating && !annotates.current) {
      document.head.append(sheet);
    }
    if (!annotating) {
      unaim();
      sheet.remove();
    }
    MutableRef.set(annotates, annotating);
  };
};
