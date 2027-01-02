import { Array as Arr, Option, String as Str, pipe } from "effect";
import type {
  AlignType,
  Blockquote,
  Paragraph,
  PhrasingContent,
  Root,
  RootContent,
  Table,
} from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { gfm } from "micromark-extension-gfm";

import type { CalloutKind } from "#/document/index.ts";

import { inlineOf } from "./inline.ts";
import type { Inline } from "./inline.ts";
import type { Align, Block } from "./lines.ts";
import { listBlockOf } from "./list.ts";
import { marksOf } from "./marks.ts";
import type { Marks } from "./marks.ts";

/** @hime5 agent-visualize.markdown.parse.passed-count */
const PASSED_COUNT = 1;

/** @hime5 agent-visualize.markdown.parse.sole-count */
const SOLE_COUNT = 1;
/** @hime5 agent-visualize.markdown.parse.alert-kinds */
const ALERT_KINDS: ReadonlyMap<string, CalloutKind> = new Map([
  ["[!NOTE]", "note"],
  ["[!TIP]", "tip"],
  ["[!IMPORTANT]", "important"],
  ["[!WARNING]", "warning"],
  ["[!CAUTION]", "caution"],
]);

/** @hime5 agent-visualize.markdown.parse.convert */
type Convert = (children: readonly RootContent[]) => readonly Block[];

const alignOf = (value: AlignType | undefined): Align => value ?? "none";

const tableBlockOf = (node: Table, marks: Marks): Block => {
  const cells = pipe(
    node.children,
    Arr.map((row) =>
      pipe(
        row.children,
        Arr.map((cell) => inlineOf(cell.children, marks)),
      ),
    ),
  );
  return {
    type: "table",
    align: pipe(node.align ?? [], Arr.map(alignOf)),
    head: pipe(
      Arr.head(cells),
      Option.getOrElse((): readonly (readonly Inline[])[] => []),
    ),
    rows: Arr.drop(cells, PASSED_COUNT),
  };
};

/** @hime5 agent-visualize.markdown.parse.alert */
interface Alert {
  readonly kind: CalloutKind;
  readonly rest: readonly PhrasingContent[];
}

const withoutBreak = (nodes: readonly PhrasingContent[]): readonly PhrasingContent[] => {
  const [first, ...rest] = nodes;
  if (Option.exists(Option.fromUndefinedOr(first), ({ type }) => type === "break")) {
    return rest;
  }
  return nodes;
};

const endsLine = (nodes: readonly PhrasingContent[]): boolean =>
  Option.match(Arr.head(nodes), { onNone: () => true, onSome: ({ type }) => type === "break" });

const alertOf = (paragraph: Paragraph): Option.Option<Alert> => {
  const [first, ...others] = paragraph.children;
  return pipe(
    Option.fromUndefinedOr(first),
    Option.filter((node) => node.type === "text"),
    Option.flatMap(({ value }) => {
      const [marker, ...lines] = Str.split("\n")(value);
      const text = Arr.join(lines, "\n");
      const name = pipe(marker, Str.trim, Str.toUpperCase);
      return pipe(
        Option.fromUndefinedOr(ALERT_KINDS.get(name)),
        Option.filter(() => Arr.isArrayNonEmpty(lines) || endsLine(others)),
        Option.map((kind) => {
          if (text === "") {
            return { kind, rest: withoutBreak(others) };
          }
          return { kind, rest: [{ type: "text", value: text }, ...others] };
        }),
      );
    }),
  );
};

const paragraphOf = (nodes: readonly PhrasingContent[], marks: Marks): readonly Block[] => {
  if (Arr.isReadonlyArrayEmpty(nodes)) {
    return [];
  }
  return [{ type: "paragraph", content: inlineOf(nodes, marks) }];
};

const blockquoteBlockOf = (node: Blockquote, marks: Marks, convert: Convert): Block => {
  const [first, ...tailNodes] = node.children;
  return pipe(
    Option.fromUndefinedOr(first),
    Option.filter((child) => child.type === "paragraph"),
    Option.flatMap(alertOf),
    Option.match({
      onNone: (): Block => ({ type: "quote", children: convert(node.children) }),
      onSome: ({ kind, rest }): Block => ({
        type: "callout",
        kind,
        children: [...paragraphOf(rest, marks), ...convert(tailNodes)],
      }),
    }),
  );
};

const htmlBlockOf = (text: string): readonly Block[] => {
  if (Str.startsWith("<!--")(text) && Str.endsWith("-->")(text)) {
    return [];
  }
  return [{ type: "paragraph", content: [{ type: "text", text }] }];
};

const convertLeafBlock = (node: RootContent, marks: Marks): readonly Block[] => {
  if (node.type === "heading") {
    return [{ type: "heading", level: node.depth, content: inlineOf(node.children, marks) }];
  }
  if (node.type === "paragraph") {
    return paragraphOf(node.children, marks);
  }
  if (node.type === "code") {
    return [{ type: "code", lang: node.lang ?? "", text: node.value }];
  }
  if (node.type === "html") {
    return htmlBlockOf(Str.trim(node.value));
  }
  return [];
};

const convertNode = (node: RootContent, marks: Marks, convert: Convert): readonly Block[] => {
  if (node.type === "list") {
    return [listBlockOf(node, convert)];
  }
  if (node.type === "blockquote") {
    return [blockquoteBlockOf(node, marks, convert)];
  }
  if (node.type === "table") {
    return [tableBlockOf(node, marks)];
  }
  if (node.type === "thematicBreak") {
    return [{ type: "hr" }];
  }
  return convertLeafBlock(node, marks);
};

const footnotesOf = (marks: Marks, convert: Convert): readonly Block[] => {
  if (Arr.isReadonlyArrayEmpty(marks.footnotes)) {
    return [];
  }
  const notes = pipe(
    marks.footnotes,
    Arr.map(({ children }) => convert(children)),
  );
  return [{ type: "footnotes", notes }];
};

const convertTree = (tree: Root): readonly Block[] => {
  const marks = marksOf(tree);
  const convert: Convert = Arr.flatMap((node) => convertNode(node, marks, convert));
  return [...convert(tree.children), ...footnotesOf(marks, convert)];
};

export const parseMarkdown = (source: string): readonly Block[] =>
  convertTree(fromMarkdown(source, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] }));

/** @hime5 agent-visualize.markdown.parse.titled */
export interface Titled {
  readonly title: Option.Option<Block>;
  readonly body: readonly Block[];
}

export const splitTitle = (blocks: readonly Block[]): Titled =>
  pipe(
    Arr.head(blocks),
    Option.filter((block) => block.type === "heading" && block.level === SOLE_COUNT),
    Option.match({
      onNone: () => ({ title: Option.none(), body: blocks }),
      onSome: (title) => ({ title: Option.some(title), body: Arr.drop(blocks, PASSED_COUNT) }),
    }),
  );
