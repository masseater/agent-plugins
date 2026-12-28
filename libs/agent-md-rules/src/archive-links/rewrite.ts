import { withoutPrefix, withoutSuffix } from "@r_masseater/quinvaro";
import { Array as Arr, Option, Order, String as Str, pipe } from "effect";

import { archivedLinkOf, linksOf, needsArchive, pageOf, readMarkdown } from "#/skill/index.ts";
import type { ArchivedLink } from "#/skill/index.ts";

/** @hime5 agent-md-rules.rewrite.start */
const START = 0;

/** @hime5 agent-md-rules.rewrite.byte-order-mark */
const BYTE_ORDER_MARK = "\uFEFF";

/** @hime5 agent-md-rules.rewrite.found-copy */
interface FoundCopy extends ArchivedLink {
  readonly destination: number;
  readonly prefix: string;
}

const copiesIn = (body: string): readonly FoundCopy[] =>
  pipe(
    linksOf(readMarkdown(body)),
    Arr.flatMap(({ url, destination }) =>
      pipe(
        archivedLinkOf(url),
        Option.map((link) => ({
          ...link,
          destination,
          prefix: withoutSuffix(link.original)(url),
        })),
        Option.toArray,
      ),
    ),
  );

const withoutMark: (text: string) => string = withoutPrefix(BYTE_ORDER_MARK);

/** @internal */
export const archivedLinksIn = (text: string): readonly ArchivedLink[] =>
  copiesIn(withoutMark(text));

const originalUrl = (url: string): string =>
  Option.match(archivedLinkOf(url), { onNone: () => url, onSome: ({ original }) => original });

/** @internal */
export const pagesIn = (text: string): readonly string[] =>
  pipe(
    text,
    withoutMark,
    readMarkdown,
    linksOf,
    Arr.map(({ url }) => originalUrl(url)),
    Arr.filter(needsArchive),
    Arr.map(pageOf),
  );

const withOriginal = (body: string, { destination, prefix }: FoundCopy): string => {
  const before = Str.slice(START, destination)(body);
  return `${before}${withoutPrefix(prefix)(Str.slice(destination)(body))}`;
};

/** @internal */
export const withOriginals = (text: string): string => {
  const body = withoutMark(text);
  const mark = Str.slice(START, text.length - body.length)(text);
  const copies = pipe(
    copiesIn(body),
    Arr.dedupeWith((left, right) => left.destination === right.destination),
    Arr.sortWith(({ destination }) => destination, Order.flip(Order.Number)),
  );
  return `${mark}${Arr.reduce(copies, body, withOriginal)}`;
};
