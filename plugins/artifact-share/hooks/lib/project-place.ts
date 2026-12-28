import { Array as Arr, Option, Record as Rec, String as Str, pipe } from "effect";
import { parseFragment } from "parse5";
import type { DefaultTreeAdapterTypes } from "parse5";

/** @hime5 agent-plugins.plugins.artifact-share.hooks.lib.project-place.element */
type Element = DefaultTreeAdapterTypes.Element;

const isElement = (node: DefaultTreeAdapterTypes.ChildNode): node is Element => "attrs" in node;

const childNamed = (
  parent: DefaultTreeAdapterTypes.ParentNode,
  name: string,
): Option.Option<Element> =>
  pipe(
    parent.childNodes,
    Arr.filter(isElement),
    Arr.findFirst(({ tagName }) => tagName === name),
  );

const attributeOf = (element: Option.Option<Element>, name: string): Option.Option<string> =>
  element.pipe(
    Option.flatMap(({ attrs }) =>
      pipe(
        attrs,
        Arr.findFirst((attribute) => attribute.name === name),
      ),
    ),
    Option.map(({ value }) => value),
    Option.filter(Str.isNonEmpty),
  );

/** @hime5 artifact-share.hooks.lib.project-place.wake */
const WAKE = "<wake ";

const wakeIn = (prompt: string): Option.Option<Element> =>
  pipe(
    prompt,
    Str.lastIndexOf(WAKE),
    Option.map((start) => pipe(prompt, Str.slice(start))),
    Option.flatMap((envelope) => childNamed(parseFragment(envelope), "wake")),
  );

export const placeIn = (prompt: string): Readonly<{ project?: string; thread?: string }> => {
  const project = wakeIn(prompt).pipe(Option.flatMap((wake) => childNamed(wake, "project")));
  const thread = project.pipe(Option.flatMap((found) => childNamed(found, "thread")));
  return Rec.getSomes({
    project: attributeOf(project, "id"),
    thread: attributeOf(thread, "ts"),
  });
};
