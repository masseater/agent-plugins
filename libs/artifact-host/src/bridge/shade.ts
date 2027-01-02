import { Record } from "effect";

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
