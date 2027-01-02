import { Array as Arr, String as Str, pipe } from "effect";
import { defaultTreeAdapter, parse } from "parse5";
import type { DefaultTreeAdapterTypes } from "parse5";

/** @hime5 artifact-host.lint.page-text.hidden-tags */
const HIDDEN_TAGS = ["script", "style", "template", "noscript"] as const;

const wordsOf = (node: DefaultTreeAdapterTypes.ChildNode): readonly string[] => {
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
