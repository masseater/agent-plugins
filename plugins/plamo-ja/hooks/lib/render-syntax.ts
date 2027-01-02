import { Array as Arr, Number as Num, Option, String as Str } from "effect";
import { fromMarkdown } from "mdast-util-from-markdown";

/** @hime5 plamo-ja.hooks.lib.render-syntax.start-offset */
const START_OFFSET = 0;

/** @hime5 plamo-ja.hooks.lib.render-syntax.initial-count */
const INITIAL_COUNT = 0;
/** @hime5 plamo-ja.hooks.lib.render-syntax.step */
const STEP = 1;

/** @hime5 plamo-ja.hooks.lib.render-syntax.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 plamo-ja.hooks.lib.render-syntax.smallest-count */
const SMALLEST_COUNT = 1;

/** @hime5 plamo-ja.hooks.lib.render-syntax.sole-count */
const SOLE_COUNT = 1;

/** @hime5 plamo-ja.hooks.lib.render-syntax.successor-index */
const SUCCESSOR_INDEX = 1;
/** @hime5 plamo-ja.hooks.lib.render-syntax.quote-prefix-size */
const QUOTE_PREFIX_SIZE = 2;

/** @hime5 plamo-ja.hooks.lib.render-syntax.child-pair-size */
const CHILD_PAIR_SIZE = 2;
/** @hime5 plamo-ja.hooks.lib.render-syntax.checkbox-length */
const CHECKBOX_LENGTH = 3;
/** @hime5 plamo-ja.hooks.lib.render-syntax.mark-length */
const MARK_LENGTH = 1;
/** @hime5 plamo-ja.hooks.lib.render-syntax.min-fence */
const MIN_FENCE = 3;
/** @hime5 plamo-ja.hooks.lib.render-syntax.max-fence-indent */
const MAX_FENCE_INDENT = 3;
/** @hime5 plamo-ja.hooks.lib.render-syntax.max-heading-level */
const MAX_HEADING_LEVEL = 6;
/** @hime5 plamo-ja.hooks.lib.render-syntax.status-markers */
const STATUS_MARKERS: ReadonlySet<string> = new Set(["✓", "✱", "○"]);
/** @hime5 plamo-ja.hooks.lib.render-syntax.bullet-markers */
const BULLET_MARKERS: ReadonlySet<string> = new Set(["-", "*", "+"]);

const isAsciiDigit = (char: string): boolean => char >= "0" && char <= "9";

const isWhitespace = (char: string): boolean => Str.isEmpty(Str.trim(char));

const repeatedFenceRun = (text: string): Option.Option<string> => {
  const first = text[START_OFFSET];
  if (first !== "`" && first !== "~") {
    return Option.none();
  }
  let end = START_OFFSET;
  while (end < text.length && text[end] === first) {
    end += STEP;
  }
  if (end >= MIN_FENCE) {
    return Option.some(Str.slice(START_OFFSET, end)(text));
  }
  return Option.none();
};

export const fenceOf = (line: string): Option.Option<string> => {
  let spaces = INITIAL_COUNT;
  while (spaces < line.length && line[spaces] === " ") {
    spaces += STEP;
  }
  if (spaces > MAX_FENCE_INDENT) {
    return Option.none();
  }
  return repeatedFenceRun(Str.slice(spaces)(line));
};

export const closesFence = (line: string, fence: string): boolean => {
  const closing = Str.trim(line);
  return Option.exists(
    repeatedFenceRun(closing),
    (run) =>
      run.length === closing.length &&
      Str.takeLeft(closing, MARK_LENGTH) === Str.takeLeft(fence, MARK_LENGTH) &&
      closing.length >= fence.length,
  );
};

const skipWhitespace = (text: string, start: number): number => {
  let pos = start;
  while (pos < text.length && isWhitespace(text[pos] ?? "")) {
    pos += STEP;
  }
  return pos;
};

const skipTaskCheckbox = (line: string, start: number): number => {
  const rest = Str.slice(start)(line);
  if (Str.startsWith("[ ]")(rest) || Str.startsWith("[x]")(rest) || Str.startsWith("[X]")(rest)) {
    const afterBox = start + CHECKBOX_LENGTH;
    const afterSpace = skipWhitespace(line, afterBox);
    if (afterSpace > afterBox) {
      return afterSpace;
    }
  }
  return start;
};

const orderedListPrefixEnd = (line: string, start: number): Option.Option<number> => {
  let digits = start;
  while (digits < line.length && isAsciiDigit(line[digits] ?? "")) {
    digits += STEP;
  }
  if (digits > start && (line[digits] === "." || line[digits] === ")")) {
    const afterSpace = skipWhitespace(line, digits + ADJACENT_OFFSET);
    if (afterSpace > digits + ADJACENT_OFFSET) {
      return Option.some(skipTaskCheckbox(line, afterSpace));
    }
  }
  return Option.none();
};

const listPrefixEnd = (line: string, start: number): Option.Option<number> => {
  const ch = line[start] ?? "";
  if (BULLET_MARKERS.has(ch)) {
    const afterSpace = skipWhitespace(line, start + ADJACENT_OFFSET);
    if (afterSpace > start + ADJACENT_OFFSET) {
      return Option.some(skipTaskCheckbox(line, afterSpace));
    }
  }
  return orderedListPrefixEnd(line, start);
};

const headingPrefixOf = (
  line: string,
  start: number,
): Option.Option<{ readonly prefix: string; readonly isHeading: boolean }> => {
  let hashes = start;
  while (hashes < line.length && line[hashes] === "#") {
    hashes += STEP;
  }
  const count = hashes - start;
  const afterSpace = skipWhitespace(line, hashes);
  if (
    Num.between({ minimum: SMALLEST_COUNT, maximum: MAX_HEADING_LEVEL })(count) &&
    afterSpace > hashes
  ) {
    return Option.some({ prefix: Str.slice(START_OFFSET, afterSpace)(line), isHeading: true });
  }
  return Option.none();
};

const quotePrefixOf = (
  line: string,
  start: number,
): { readonly prefix: string; readonly isHeading: boolean } => {
  const nextChar = line[start + ADJACENT_OFFSET];
  let afterQuote = start + ADJACENT_OFFSET;
  if (nextChar === " " || nextChar === "\t") {
    afterQuote = start + QUOTE_PREFIX_SIZE;
  }
  return { prefix: Str.slice(START_OFFSET, afterQuote)(line), isHeading: false };
};

const statusPrefixOf = (
  line: string,
  start: number,
): Option.Option<{ readonly prefix: string; readonly isHeading: boolean }> => {
  const afterSpace = skipWhitespace(line, start + ADJACENT_OFFSET);
  if (afterSpace > start + ADJACENT_OFFSET) {
    return Option.some({ prefix: Str.slice(START_OFFSET, afterSpace)(line), isHeading: false });
  }
  return Option.none();
};

export const prefixOf = (
  line: string,
): Option.Option<{ readonly prefix: string; readonly isHeading: boolean }> => {
  const start = skipWhitespace(line, START_OFFSET);
  const first = line[start] ?? "";
  if (STATUS_MARKERS.has(first)) {
    return statusPrefixOf(line, start);
  }
  if (start <= MAX_FENCE_INDENT && first === "#") {
    return headingPrefixOf(line, start);
  }
  if (first === ">") {
    return Option.some(quotePrefixOf(line, start));
  }
  return Option.map(listPrefixEnd(line, start), (end) => ({
    prefix: Str.slice(START_OFFSET, end)(line),
    isHeading: false,
  }));
};

const isStrongParagraph = (
  children: readonly { readonly type: string; readonly value?: string }[],
): boolean => {
  const firstStrong = Option.exists(Arr.head(children), (child) => child.type === "strong");
  if (!firstStrong) {
    return false;
  }
  if (children.length === SOLE_COUNT) {
    return true;
  }
  return (
    children.length === CHILD_PAIR_SIZE &&
    Option.exists(
      Arr.get(children, SUCCESSOR_INDEX),
      (child) => child.type === "text" && child.value === ":",
    )
  );
};

export const isLabelLine = (line: string): boolean => {
  const tree = fromMarkdown(Str.trim(line));
  return (
    tree.children.length === SOLE_COUNT &&
    Option.exists(
      Arr.head(tree.children),
      (only) => only.type === "paragraph" && isStrongParagraph(only.children),
    )
  );
};

const isThematicBreak = (line: string): boolean => {
  const tree = fromMarkdown(line);
  return (
    tree.children.length === SOLE_COUNT &&
    Option.exists(Arr.head(tree.children), (first) => first.type === "thematicBreak")
  );
};

export const isVerbatim = (line: string): boolean =>
  Str.isEmpty(Str.trim(line)) || Str.startsWith("|")(Str.trimStart(line)) || isThematicBreak(line);
