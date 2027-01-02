import { textOf } from "@r_masseater/quinvaro";
import { Array as Arr, String as Str, pipe } from "effect";
import type { Option } from "effect";
import { defaultTreeAdapter, parse } from "parse5";
import type { DefaultTreeAdapterTypes } from "parse5";

const titlesIn = (node: DefaultTreeAdapterTypes.ChildNode): readonly string[] => {
  if (!defaultTreeAdapter.isElementNode(node)) {
    return [];
  }
  if (node.tagName === "title") {
    return [pipe(textOf(node), Str.trim)];
  }
  return pipe(node.childNodes, Arr.flatMap(titlesIn));
};

export const pageTitle = (html: string): Option.Option<string> =>
  pipe(parse(html).childNodes, Arr.flatMap(titlesIn), Arr.findFirst(Str.isNonEmpty));
