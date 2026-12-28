import { textOf } from "@r_masseater/quinvaro";
import { Array as Arr, String as Str, pipe } from "effect";
import type { Option } from "effect";
import { defaultTreeAdapter, parse } from "parse5";
import type { DefaultTreeAdapterTypes } from "parse5";

/** @hime5 artifact-host.lint.page-text.node */
type Node = DefaultTreeAdapterTypes.ChildNode;

/** @hime5 artifact-host.lint.page-text.hidden-tags */
const HIDDEN_TAGS = ["script", "style", "template", "noscript"] as const;

const wordsOf = (node: Node): readonly string[] => {
  if (defaultTreeAdapter.isTextNode(node)) {
    return [node.value];
  }
  if (!defaultTreeAdapter.isElementNode(node) || pipe(HIDDEN_TAGS, Arr.contains(node.nodeName))) {
    return [];
  }
  return pipe(node.childNodes, Arr.flatMap(wordsOf));
};

export const pageText = (html: string): string =>
  pipe(
    parse(html).childNodes,
    Arr.flatMap(wordsOf),
    Arr.join(" "),
    Str.replaceAll(/\s+/gu, " "),
    Str.trim,
  );

const titlesIn = (node: Node): readonly string[] => {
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
