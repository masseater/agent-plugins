import { Record } from "effect";

/** @hime5 artifact-host.bridge.shade.attributes */
type Attributes = Readonly<Record<string, string>>;

export const make = <Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  attributes: Attributes = {},
  ...children: readonly (Node | string)[]
): HTMLElementTagNameMap[Tag] => {
  const element = document.createElement(tag);
  for (const [name, value] of Record.toEntries(attributes)) {
    element.setAttribute(name, value);
  }
  element.replaceChildren(...children);
  return element;
};

export const shade = (place: Element, css: string): HTMLElement => {
  const host = make("div");
  const drawn = make("div");
  host.attachShadow({ mode: "closed" }).replaceChildren(make("style", {}, css), drawn);
  place.replaceChildren(host);
  return drawn;
};
