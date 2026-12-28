import { Array as Arr, Match, pipe } from "effect";

import { plainText } from "./inline.ts";
import type { Block } from "./lines.ts";
import { nestedBlocks } from "./nested-blocks.ts";

const ownText = (block: Block): string =>
  Match.value(block).pipe(
    Match.discriminators("type")({
      heading: ({ content }) => plainText(content),
      paragraph: ({ content }) => plainText(content),
      code: ({ text }) => text,
      table: ({ head, rows }) =>
        pipe([head, ...rows], Arr.flatten, Arr.map(plainText), Arr.join(" ")),
    }),
    Match.orElse(() => ""),
  );

export const textOf = (blocks: readonly Block[]): string =>
  pipe(
    blocks,
    Arr.flatMap((block) => [ownText(block), textOf(nestedBlocks(block))]),
    Arr.filter((text) => text !== ""),
    Arr.join(" "),
  );
