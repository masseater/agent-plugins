import { Array as Arr, HashSet, MutableRef, String as Str, pipe } from "effect";

import { make } from "./shade.ts";
import { tell } from "./wire.ts";
import type { Orders } from "./wire.ts";

/** @hime5 artifact-host.bridge.outline.mark */
const CHANGED = "data-artifact-changed";

/** @hime5 artifact-host.bridge.outline.css */
const CSS_TEXT = `[${CHANGED}] { outline: 3px solid Highlight !important; outline-offset: 2px !important; }`;

/** @hime5 artifact-host.bridge.outline.unread */
const UNREAD = "script, style, noscript, template";

const isWritten = (node: Node): boolean =>
  node instanceof Text && pipe(node.data, Str.trim, Str.isNonEmpty);

const hasOwnText = (element: Element): boolean =>
  !element.matches(UNREAD) && pipe(Arr.fromIterable(element.childNodes), Arr.some(isWritten));

const textOf = ({ textContent }: Element): string =>
  pipe(textContent, Str.replaceAll(/\s+/gu, " "), Str.trim);

const outlined = (): readonly (readonly [Element, string])[] =>
  pipe(
    Arr.fromIterable(document.body.querySelectorAll("*")),
    Arr.filter(hasOwnText),
    Arr.map((element) => [element, textOf(element)] as const),
  );

const markChanged = (others: readonly string[]): void => {
  const known = HashSet.fromIterable(others);
  for (const [element, text] of outlined()) {
    element.toggleAttribute(CHANGED, !HashSet.has(known, text));
  }
};

export const outlining = (): ((orders: Orders) => void) => {
  const told = MutableRef.make(false);
  return ({ outlining: wanted, compared }) => {
    if (!wanted) {
      return;
    }
    if (!told.current) {
      MutableRef.set(told, true);
      document.head.append(make("style", {}, CSS_TEXT));
      const texts = pipe(
        outlined(),
        Arr.map(([, text]) => text),
      );
      tell({ _tag: "Outlined", texts });
    }
    if (Arr.isReadonlyArrayNonEmpty(compared)) {
      markChanged(compared);
    }
  };
};
