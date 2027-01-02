import { MutableRef, Option, Record, pipe } from "effect";

import { elementAnchor, rectOf, selectedAnchor } from "./anchor.ts";
import { makingIn } from "./shade.ts";
import type { News, Orders, Surface } from "./wire.ts";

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

const pickedAt = (element: Element): News => {
  const [anchor, rect] = pipe(
    selectedAnchor(element.ownerDocument),
    Option.getOrElse(() => [elementAnchor(element), element.getBoundingClientRect()] as const),
  );
  return { _tag: "Picked", anchor, rect: rectOf(rect) };
};

const handlersFor = (
  tell: Surface["tell"],
  unaim: () => void,
): Readonly<Record<string, (event: Event) => void>> => {
  const pickInstead = (event: Event): void => {
    const aimed = aimedAt(event);
    if (Option.isSome(aimed)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      tell(pickedAt(aimed.value));
    }
  };
  return {
    click: pickInstead,
    pointerover: (event): void => {
      unaim();
      Option.map(aimedAt(event), (element) => {
        element.setAttribute(AIM, "");
      });
    },
    keydown: (event): void => {
      if (event instanceof KeyboardEvent && event.key === "Enter") {
        pickInstead(event);
      }
    },
  };
};

export const pointing = ({ page, tell }: Surface): ((orders: Orders) => void) => {
  const annotates = MutableRef.make(false);
  const unaim = (): void => {
    for (const element of page.querySelectorAll(`[${AIM}]`)) {
      element.removeAttribute(AIM);
    }
  };
  const sheet = makingIn(page)("style", {}, CSS_TEXT);
  for (const [name, handle] of Record.toEntries(handlersFor(tell, unaim))) {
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
      page.head.append(sheet);
    }
    if (!annotating) {
      unaim();
      sheet.remove();
    }
    MutableRef.set(annotates, annotating);
  };
};
