import { Array as Arr, Option, pipe } from "effect";
import type { List, RootContent } from "mdast";

import type { Block } from "./lines.ts";

/** @hime5 agent-visualize.markdown.list.default-start */
const DEFAULT_START = 1;

const startOf = (node: List): number => {
  if (node.ordered === true) {
    return node.start ?? DEFAULT_START;
  }
  return DEFAULT_START;
};

export const listBlockOf = (
  node: List,
  convertChildren: (children: readonly RootContent[]) => readonly Block[],
): Block => ({
  type: "list",
  ordered: node.ordered === true,
  start: startOf(node),
  items: pipe(
    node.children,
    Arr.map((item) => ({
      checked: Option.fromNullishOr(item.checked),
      blocks: convertChildren(item.children),
    })),
  ),
});
