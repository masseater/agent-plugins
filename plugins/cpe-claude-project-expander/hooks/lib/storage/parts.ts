import {
  Array as Arr,
  Effect,
  Number as Num,
  Option,
  Order,
  Predicate,
  String as Str,
  flow,
  pipe,
} from "effect";

import { FILES } from "#hooks/lib/place.ts";

import { namesUnder } from "./store.ts";
import type { Bytes, Files, Tree } from "./store.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.parts.suffix */
const SUFFIX = ".cpe-parts";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.parts.whole-until */
const WHOLE_UNTIL = 10_485_760;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.parts.part-size */
const PART_SIZE = 4_194_304;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.parts.newline */
const NEWLINE = 10;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.parts.digits */
const DIGITS = 4;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.parts.start */
const START = 0;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.parts.entry */
type Entry = readonly [string, Option.Option<Bytes>];

const bytesOf = (content: Bytes): Uint8Array => {
  if (Predicate.isString(content)) {
    return new TextEncoder().encode(content);
  }
  return content;
};

const endOfPart = (bytes: Uint8Array, start: number): number => {
  const limit = start + PART_SIZE;
  if (bytes.length <= limit) {
    return bytes.length;
  }
  const newline = bytes.lastIndexOf(NEWLINE, limit);
  if (newline < start) {
    return limit;
  }
  return Num.increment(newline);
};

const cut = (bytes: Uint8Array): readonly Uint8Array[] =>
  Arr.unfold(START, (start) => {
    if (start >= bytes.length) {
      return Option.none();
    }
    const end = endOfPart(bytes, start);
    return Option.some([bytes.subarray(start, end), end] as const);
  });

const partName = (name: string, order: number): string =>
  `${name}${SUFFIX}/${pipe(String(order), Str.padStart(DIGITS, "0"))}`;

const stored = ([name, content]: Entry): readonly Entry[] => {
  const bytes = pipe(content, Option.map(bytesOf));
  if (!Option.exists(bytes, ({ length }) => length > WHOLE_UNTIL)) {
    return [[name, content]];
  }
  return pipe(
    Option.toArray(bytes),
    Arr.flatMap(cut),
    Arr.map((part, order) => [partName(name, order), Option.some(part)] as const),
  );
};

/** @internal */
export const wholeName = (name: string): string =>
  pipe(
    Str.lastIndexOf(`${SUFFIX}/`)(name),
    Option.match({ onNone: () => name, onSome: (end) => Str.slice(START, end)(name) }),
  );

/** @internal */
export const splitLarge = Effect.fn(function* splitLarge(tree: Tree, files: Files) {
  const known = yield* namesUnder(tree, FILES);
  const outdated = pipe(
    known,
    Arr.filter((name) => files.has(wholeName(name))),
    Arr.map((name): Entry => [name, Option.none()]),
  );
  return new Map([...outdated, ...pipe(Arr.fromIterable(files), Arr.flatMap(stored))]);
});

/** @internal */
export const wholeFiles: (
  names: readonly string[],
) => Readonly<Record<string, Arr.NonEmptyReadonlyArray<string>>> = flow(
  Arr.sortBy(Order.String),
  Arr.groupBy(wholeName),
);
