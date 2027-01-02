import { Array as Arr, Record, pipe } from "effect";

/** @hime5 artifact-host.bridge.shade.attributes */
type Attributes = Readonly<Record<string, string>>;

/** @hime5 artifact-host.bridge.shade.make */
type Make = <Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  attributes?: Attributes,
  ...children: readonly (Node | string)[]
) => HTMLElementTagNameMap[Tag];

export const makingIn = (page: Document): Make => {
  const make: Make = (tag, attributes = {}, ...children) => {
    const element = page.createElement(tag);
    for (const [name, value] of Record.toEntries(attributes)) {
      element.setAttribute(name, value);
    }
    element.replaceChildren(...children);
    return element;
  };
  return make;
};

export const shade = (place: Element, css: string): HTMLElement => {
  const make = makingIn(place.ownerDocument);
  const host = make("div");
  const drawn = make("div");
  host.attachShadow({ mode: "closed" }).replaceChildren(make("style", {}, css), drawn);
  place.replaceChildren(host);
  return drawn;
};

/** @hime5 artifact-host.bridge.shade.placed */
type Placed = Readonly<{ button: HTMLElement; spot: Pick<DOMRect, "x" | "y"> }>;

/** @hime5 artifact-host.bridge.shade.first-of-type */
const FIRST_OF_TYPE = 1;

export const drawnAt = (page: Document, placed: readonly Placed[]): readonly HTMLElement[] => {
  const spots = pipe(
    placed,
    Arr.map(
      ({ spot: { x, y } }, index) =>
        `button:nth-of-type(${index + FIRST_OF_TYPE}) { left: ${x}px; top: ${y}px; }`,
    ),
  );
  const buttons = pipe(
    placed,
    Arr.map(({ button }) => button),
  );
  return [makingIn(page)("style", {}, ...spots), ...buttons];
};
