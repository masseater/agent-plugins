import { Array as Arr, Effect, Option, pipe } from "effect";

import { DocumentError } from "#/document/index.ts";

import { highlightable } from "./highlight.ts";
import type { Block } from "./lines.ts";
import { nestedBlocks } from "./nested-blocks.ts";

type Code = Extract<Block, { readonly type: "code" }>;

/** @hime5 agent-visualize.markdown.code-languages.uncolored */
const UNCOLORED: readonly string[] = ["text"];

const isCode = (block: Block): block is Code => block.type === "code";

const codeBlocksOf = (blocks: readonly Block[]): readonly Code[] =>
  pipe(
    blocks,
    Arr.flatMap((block) => [
      ...pipe([block], Arr.filter(isCode)),
      ...codeBlocksOf(nestedBlocks(block)),
    ]),
  );

const accepted = (lang: string): boolean =>
  Arr.contains(UNCOLORED, lang) || Arr.contains(highlightable(), lang);

const reasonOf = (source: string, lang: string): string => {
  if (lang === "") {
    return `${source} has a code block without a language, so it cannot be highlighted. Name the language after the opening fence, or write text there for a block that is not code.`;
  }
  if (lang === "mermaid") {
    return `${source} has a mermaid code block, which the page cannot draw. Draw the figure as an SVG file next to the page and show it as an image: ![what the figure shows](figure.svg).`;
  }
  return `${source} has a code block in ${lang}, which cannot be highlighted. Use one of ${Arr.join(highlightable(), ", ")}, or write text there to show the block without colors.`;
};

/** @internal */
export const requireLanguages = Effect.fn(function* requireLanguages(
  source: string,
  blocks: readonly Block[],
) {
  const refused = pipe(
    codeBlocksOf(blocks),
    Arr.findFirst((code) => !accepted(code.lang)),
  );
  if (Option.isSome(refused)) {
    return yield* DocumentError.make({ reason: reasonOf(source, refused.value.lang) });
  }
  return blocks;
});
