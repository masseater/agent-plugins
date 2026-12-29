import { Array as Arr, Option, String as Str, pipe } from "effect";

import type { FeedbackAnchor, Rect } from "#/contract/index.ts";

export type Anchor = typeof FeedbackAnchor.Type;

/** @hime5 artifact-host.bridge.anchor.pass-mark */
const PASS_MARK = "~";

/** @hime5 artifact-host.bridge.anchor.after-pass */
const AFTER_PASS = 1;

const pagePath = (): string => {
  const segments = pipe(location.pathname, Str.split("/"));
  return pipe(
    segments,
    Arr.findFirstIndex(Str.startsWith(PASS_MARK)),
    Option.match({
      onNone: () => "",
      onSome: (index) => pipe(segments, Arr.drop(index + AFTER_PASS), Arr.join("/")),
    }),
    decodeURIComponent,
  );
};

const target = (): Readonly<{ targetPath?: string }> => {
  const targetPath = pagePath();
  if (targetPath === "") {
    return {};
  }
  return { targetPath };
};

/** @hime5 artifact-host.bridge.anchor.alone */
const ALONE = 1;

const stepTo = (parent: Element, element: Element): string => {
  const alike = pipe(
    Arr.fromIterable(parent.children),
    Arr.filter(({ localName }) => localName === element.localName),
  );
  const place = alike.indexOf(element) + ALONE;
  return `${CSS.escape(element.localName)}:nth-of-type(${place})`;
};

const isAlone = (selector: string): boolean => document.querySelectorAll(selector).length === ALONE;

const nameOf = ({ id }: Element): Option.Option<string> =>
  pipe(
    Option.liftPredicate(id, Str.isNonEmpty),
    Option.map((name) => `#${CSS.escape(name)}`),
    Option.filter(isAlone),
  );

const selectorOf = (element: Element): string => {
  const inside = pipe(
    Option.fromNullOr(element.parentElement),
    Option.filter(() => element !== document.body),
  );
  return pipe(
    nameOf(element),
    Option.orElse(() =>
      pipe(
        inside,
        Option.map((parent) => `${selectorOf(parent)} > ${stepTo(parent, element)}`),
      ),
    ),
    Option.getOrElse(() => CSS.escape(element.localName)),
  );
};

/** @hime5 artifact-host.bridge.anchor.label-length */
const LABEL_LENGTH = 80;

const labelOf = (element: Element): string => {
  const label =
    element.getAttribute("aria-label") ?? element.getAttribute("alt") ?? element.textContent;
  return pipe(label, Str.trim, Str.takeLeft(LABEL_LENGTH));
};

export const elementAnchor = (element: Element): Anchor => ({
  kind: "element",
  ...target(),
  selector: selectorOf(element),
  tagName: element.localName,
  accessibleLabel: labelOf(element),
});

const closestElement = (node: Node): Element => {
  if (node instanceof Element) {
    return node;
  }
  return node.parentElement ?? document.body;
};

const squeezed = Str.replaceAll(/\s+/gu, "");

const holds =
  (quote: string) =>
  ({ textContent }: Element): boolean =>
    pipe(squeezed(textContent), Str.includes(squeezed(quote)));

const holderOf = (element: Element, quote: string): Element => {
  if (holds(quote)(element) || element.parentElement === null) {
    return element;
  }
  return holderOf(element.parentElement, quote);
};

/** @hime5 artifact-host.bridge.anchor.no-width */
const NO_WIDTH = 0;

const lastLineOf = (range: Range): DOMRect =>
  pipe(
    Arr.fromIterable(range.getClientRects()),
    Arr.findLast(({ width }) => width > NO_WIDTH),
    Option.getOrElse(() => range.getBoundingClientRect()),
  );

/** @hime5 artifact-host.bridge.anchor.fields */
const FIELDS = "input:focus, textarea:focus, select:focus";

const isWriting = (): boolean => document.querySelector(FIELDS) !== null;

const anchorIn = (range: Range, quote: string): Anchor => {
  const holder = holderOf(closestElement(range.startContainer), quote);
  return { kind: "text", ...target(), quote, selector: selectorOf(holder) };
};

export const selectedAnchor = (): Option.Option<readonly [Anchor, DOMRect]> =>
  pipe(
    Option.fromNullOr(getSelection()),
    Option.filter((selection) => !selection.isCollapsed && !isWriting()),
    Option.map((selection) => {
      const quote = pipe(selection.toString(), Str.trim);
      return [quote, selection.getRangeAt(selection.rangeCount - ALONE)] as const;
    }),
    Option.filter(([quote]) => Str.isNonEmpty(quote)),
    Option.map(([quote, range]) => [anchorIn(range, quote), lastLineOf(range)] as const),
  );

const quoted = (quote: string): Option.Option<Element> =>
  pipe(Arr.fromIterable(document.body.querySelectorAll("*")), Arr.findLast(holds(quote)));

const selected = (selector: string): Option.Option<Element> =>
  Option.liftThrowable(() => document.querySelector(selector))().pipe(
    Option.flatMap(Option.fromNullOr),
  );

const elementAt = (anchor: Anchor): Option.Option<Element> => {
  if (anchor.kind === "file") {
    return Option.some(document.body);
  }
  if (anchor.kind === "element") {
    return selected(anchor.selector);
  }
  return Option.fromUndefinedOr(anchor.selector).pipe(
    Option.flatMap(selected),
    Option.filter(holds(anchor.quote)),
    Option.orElse(() => quoted(anchor.quote)),
  );
};

export const placeOf = (anchor: Anchor): Option.Option<Element> =>
  pipe(
    Option.some(anchor),
    Option.filter(({ targetPath = "" }) => targetPath === pagePath()),
    Option.flatMap(elementAt),
  );

export const rectOf = ({ x, y, width, height }: DOMRectReadOnly): typeof Rect.Type => ({
  x,
  y,
  width,
  height,
});
