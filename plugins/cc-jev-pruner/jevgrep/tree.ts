import { Array as Arr, Option, String as Str, pipe } from "effect";
import type { Node } from "web-tree-sitter";

export type { Language, Node } from "web-tree-sitter";

export const field = (node: Node, name: string): Option.Option<Node> =>
  Option.fromNullishOr(node.childForFieldName(name));

export const isComment = (node: Node): boolean =>
  node.type === "comment" || Str.endsWith("_comment")(node.type);

export const fieldText = (node: Node, name: string): Option.Option<string> =>
  pipe(
    field(node, name),
    Option.map((child) => child.text),
  );

export const walkNodes = (root: Node): readonly Node[] => {
  const visited: Node[] = [];
  const stack: Node[] = [root];
  while (Arr.isReadonlyArrayNonEmpty(stack)) {
    for (const next of Option.toArray(Option.fromUndefinedOr(stack.pop()))) {
      visited.push(next);
      stack.push(...Arr.reverse(next.namedChildren));
    }
  }
  return visited;
};
