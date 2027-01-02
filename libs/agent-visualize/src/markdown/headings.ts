import { Array as Arr, Option, Record as Rec, String as Str, pipe } from "effect";

import { plainText } from "./inline.ts";
import type { Block } from "./lines.ts";
import { nestedBlocks } from "./nested-blocks.ts";

/** @hime5 agent-visualize.markdown.headings.toc-entry */
export interface TocEntry {
  readonly id: string;
  readonly text: string;
  readonly level: number;
}

type Heading = Extract<Block, { readonly type: "heading" }>;
/** @hime5 agent-visualize.markdown.headings.seen */
type Seen = Readonly<Record<string, number>>;

/** @hime5 agent-visualize.markdown.headings.not-word */
const NOT_WORD = /[^\p{Alphabetic}\p{M}\p{Nd}\p{Pc}\s-]/gu;
/** @hime5 agent-visualize.markdown.headings.space */
const SPACE = /\s/gu;
/** @hime5 agent-visualize.markdown.headings.unused-count */
const UNUSED_COUNT = 0;
/** @hime5 agent-visualize.markdown.headings.step */
const STEP = 1;
/** @hime5 agent-visualize.markdown.headings.section */
const SECTION = 2;
/** @hime5 agent-visualize.markdown.headings.subsection */
const SUBSECTION = 3;
/** @hime5 agent-visualize.markdown.headings.toc-levels */
const TOC_LEVELS: ReadonlySet<number> = new Set([SECTION, SUBSECTION]);

const headingsIn = (blocks: readonly Block[]): readonly Heading[] =>
  pipe(
    blocks,
    Arr.flatMap((block): readonly Heading[] => {
      if (block.type === "heading") {
        return [block];
      }
      return headingsIn(nestedBlocks(block));
    }),
  );

const baseOf = (text: string): string =>
  pipe(
    Str.trim(text),
    Str.toLowerCase,
    Str.replaceAll(NOT_WORD, ""),
    Str.replaceAll(SPACE, "-"),
    Option.liftPredicate(Str.isNonEmpty),
    Option.getOrElse(() => "section"),
  );

const freeSlug = (seen: Seen, base: string, count: number): readonly [string, number] => {
  const slug = `${base}-${count}`;
  if (Rec.has(seen, slug)) {
    return freeSlug(seen, base, count + STEP);
  }
  return [slug, count];
};

const slugged = (seen: Seen, heading: Heading): readonly [Seen, string] => {
  const base = baseOf(plainText(heading.content));
  return Option.match(Rec.get(seen, base), {
    onNone: () => [Rec.set(seen, base, UNUSED_COUNT), base],
    onSome: (count) => {
      const [slug, used] = freeSlug(seen, base, count + STEP);
      return [pipe(seen, Rec.set(base, used), Rec.set(slug, UNUSED_COUNT)), slug];
    },
  });
};

/** @hime5 agent-visualize.markdown.headings.page-headings */
export interface PageHeadings {
  readonly idOf: (heading: Block) => Option.Option<string>;
  readonly ids: readonly string[];
  readonly toc: readonly TocEntry[];
}

export const outlineOf = (blocks: readonly Block[]): PageHeadings => {
  const headings = headingsIn(blocks);
  const [, ids] = Arr.mapAccum(headings, {}, slugged);
  const byHeading = new Map<Block, string>(Arr.zip(headings, ids));
  const toc = pipe(
    Arr.zip(headings, ids),
    Arr.filter(([heading]) => TOC_LEVELS.has(heading.level)),
    Arr.map(([heading, id]) => ({ id, text: plainText(heading.content), level: heading.level })),
  );
  return { idOf: (heading) => Option.fromUndefinedOr(byHeading.get(heading)), ids, toc };
};
