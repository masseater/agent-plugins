import { Array as Arr, Number as Num, Option, Order, String as Str, pipe } from "effect";
import type { Link, Node, Parent } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmAutolinkLiteralFromMarkdown } from "mdast-util-gfm-autolink-literal";
import { gfmAutolinkLiteral } from "micromark-extension-gfm-autolink-literal";

import { TranslateDirectionSchema } from "./schema.ts";
import type { TranslateDirection } from "./schema.ts";
import { codePointsOf } from "./text-units.ts";

/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.absent-amount */
const ABSENT_AMOUNT = 0;

/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.start-offset */
const START_OFFSET = 0;

/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.empty-size */
const EMPTY_SIZE = 0;
/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.smallest-count */
const SMALLEST_COUNT = 1;

/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.step */
const STEP = 1;

/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.final-offset */
const FINAL_OFFSET = 1;

/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.sole-count */
const SOLE_COUNT = 1;

/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.adjacent-offset */
const ADJACENT_OFFSET = 1;
/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.escaped-size */
const ESCAPED_SIZE = 2;
/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.indent-limit */
const INDENT_LIMIT = 3;

/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.shortest-fence */
const SHORTEST_FENCE = 3;

/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.rule-mark-size */
const RULE_MARK_SIZE = 3;
/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.max-heading */
const MAX_HEADING = 6;
/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.japanese-script */
const JAPANESE_SCRIPT = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/gu;
/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.japanese-ratio-weight */
const JAPANESE_RATIO_WEIGHT = 3;
/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.newline */
export const NEWLINE = "\n";
/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.cr */
const CR = "\r";
/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.http-protocols */
const HTTP_PROTOCOLS: ReadonlySet<string> = new Set(["http:", "https:"]);
/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.bullet-chars */
const BULLET_CHARS: ReadonlySet<string> = new Set(["-", "*", "+"]);
/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.status-chars */
const STATUS_CHARS: ReadonlySet<string> = new Set(["✓", "✱", "○"]);

const inHeadingRange = Num.between({ minimum: SMALLEST_COUNT, maximum: MAX_HEADING });

/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.placeholder-entry */
export interface PlaceholderEntry {
  readonly token: string;
  readonly raw: string;
}

/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.protected-text */
export interface ProtectedText {
  readonly text: string;
  readonly entries: readonly PlaceholderEntry[];
}

/** @hime5 sarashina-equipment.hooks.lib.markdown-syntax.chunk-segment */
export type ChunkSegment =
  | { readonly kind: "raw"; readonly content: string }
  | {
      readonly kind: "prose";
      readonly prefix: string;
      readonly body: string;
      readonly hasNewline: boolean;
    };

/** @internal */
export const isSpaceChar = (ch: string): boolean => ch === " " || ch === "\t";

const parseMd = (text: string): ReturnType<typeof fromMarkdown> =>
  fromMarkdown(text, {
    extensions: [gfmAutolinkLiteral()],
    mdastExtensions: [gfmAutolinkLiteralFromMarkdown()],
  });

const isParentNode = (node: Node): node is Parent => "children" in node;
const isLinkNode = (node: Node): node is Link => node.type === "link";

/** @internal */
export const linkTextOf = (node: Link): string =>
  pipe(
    node.children,
    Arr.flatMap((child) => {
      if (child.type === "text") {
        return [child.value];
      }
      return [];
    }),
    Arr.join(""),
  );

const isBareUrlLink = (node: Link): boolean => {
  const label = linkTextOf(node);
  const matches = label === node.url || `http://${label}` === node.url;
  return matches && URL.canParse(node.url) && HTTP_PROTOCOLS.has(new URL(node.url).protocol);
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.markdown-syntax.span */
interface Span {
  readonly start: number;
  readonly end: number;
}

const bySpanStart = Order.mapInput(Num.Order, (span: Span) => span.start);

const spanOfNode = (node: Node): Option.Option<Span> => {
  const positionOpt = Option.fromUndefinedOr(node.position);
  if (Option.isNone(positionOpt)) {
    return Option.none();
  }
  const startOpt = Option.fromUndefinedOr(positionOpt.value.start.offset);
  const endOpt = Option.fromUndefinedOr(positionOpt.value.end.offset);
  if (Option.isSome(startOpt) && Option.isSome(endOpt) && endOpt.value > startOpt.value) {
    return Option.some({ start: startOpt.value, end: endOpt.value });
  }
  return Option.none();
};

const isProtectedNode = (node: Node): boolean =>
  node.type === "inlineCode" || node.type === "code" || (isLinkNode(node) && isBareUrlLink(node));

const collectProtectedSpans = (node: Node): readonly Span[] => {
  if (isProtectedNode(node)) {
    return Option.toArray(spanOfNode(node));
  }
  if (isParentNode(node)) {
    return pipe(node.children, Arr.flatMap(collectProtectedSpans));
  }
  return [];
};

const chooseSentinelPrefix = (text: string, attempt: number = ABSENT_AMOUNT): string => {
  let candidate = "[[SC";
  if (attempt > START_OFFSET) {
    candidate = `[[SC_${attempt}_`;
  }
  if (!Str.includes(candidate)(text)) {
    return candidate;
  }
  return chooseSentinelPrefix(text, attempt + STEP);
};

const mergeSpans = (spans: readonly Span[]): readonly Span[] => {
  const sorted = pipe(
    spans,
    Arr.sortWith((span) => span, bySpanStart),
  );
  const merged: Span[] = [];
  for (const span of sorted) {
    const last = Arr.last(merged);
    if (Option.isNone(last) || span.start >= last.value.end) {
      merged.push(span);
    }
  }
  return merged;
};

const applySpanMasks = (text: string, spans: readonly Span[], prefix: string): ProtectedText => {
  const entries: PlaceholderEntry[] = [];
  let cursor = START_OFFSET;
  let result = "";
  for (const span of spans) {
    const token = `${prefix}${entries.length}]]`;
    entries.push({ token, raw: pipe(text, Str.slice(span.start, span.end)) });
    result += `${pipe(text, Str.slice(cursor, span.start))}${token}`;
    cursor = span.end;
  }
  return { text: `${result}${pipe(text, Str.slice(cursor))}`, entries };
};

/** @internal */
export const protectInlineTokens = (text: string): ProtectedText => {
  const spans = collectProtectedSpans(parseMd(text));
  if (Arr.isReadonlyArrayEmpty(spans)) {
    return { text, entries: [] };
  }
  return applySpanMasks(text, mergeSpans(spans), chooseSentinelPrefix(text));
};

const countOccurrences = (haystack: string, needle: string): number => {
  if (Str.isEmpty(needle)) {
    return ABSENT_AMOUNT;
  }
  return Str.split(haystack, needle).length - FINAL_OFFSET;
};

/** @internal */
export const restoreInlineTokens = (
  translated: string,
  entries: readonly PlaceholderEntry[],
): Option.Option<string> => {
  let restored = translated;
  for (const entry of entries) {
    if (countOccurrences(restored, entry.token) !== SOLE_COUNT) {
      return Option.none();
    }
    restored = pipe(restored, Str.split(entry.token), Arr.join(entry.raw));
  }
  return Option.some(restored);
};

const isAsciiAlpha = (ch: string): boolean => (ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z");

const isDigit = (ch: string): boolean => ch >= "0" && ch <= "9";

const countJapaneseChars = (text: string): number =>
  pipe(
    Str.match(JAPANESE_SCRIPT)(text),
    Option.match({ onNone: () => ABSENT_AMOUNT, onSome: (matches) => matches.length }),
  );

const countAsciiLetters = (text: string): number =>
  pipe(codePointsOf(text), Arr.filter(isAsciiAlpha)).length;

const proseOnly = (text: string): string => {
  const masked = protectInlineTokens(text);
  let cleaned = masked.text;
  for (const entry of masked.entries) {
    cleaned = pipe(cleaned, Str.replace(entry.token, ""));
  }
  return cleaned;
};

/** @internal */
export const shouldTranslateLine = (text: string, direction: TranslateDirection): boolean => {
  const prose = Str.trim(proseOnly(text));
  if (Str.isEmpty(prose)) {
    return false;
  }
  const jpCount = countJapaneseChars(prose);
  if (direction === TranslateDirectionSchema.enums.jaToEn) {
    return jpCount > EMPTY_SIZE;
  }
  const latinCount = countAsciiLetters(prose);
  return latinCount > EMPTY_SIZE && jpCount * JAPANESE_RATIO_WEIGHT <= latinCount;
};

const charAt = (line: string, idx: number): string =>
  Option.getOrElse(Option.fromUndefinedOr(line[idx]), () => "");

const countLeadingChar = (line: string, start: number, target: string): number => {
  let pos = start;
  while (pos < line.length && charAt(line, pos) === target) {
    pos += STEP;
  }
  return pos;
};

const fenceMarkerOf = (line: string): Option.Option<string> => {
  const indent = countLeadingChar(line, START_OFFSET, " ");
  if (indent > INDENT_LIMIT) {
    return Option.none();
  }
  const marker = charAt(line, indent);
  if (marker !== "`" && marker !== "~") {
    return Option.none();
  }
  const end = countLeadingChar(line, indent, marker);
  if (end - indent >= SHORTEST_FENCE) {
    return Option.some(pipe(line, Str.slice(indent, end)));
  }
  return Option.none();
};

const isFenceClose = (line: string, opening: string): boolean => {
  const trimmed = Str.trim(line);
  const markerOpt = Arr.head(codePointsOf(opening));
  if (Option.isNone(markerOpt) || trimmed.length < opening.length) {
    return false;
  }
  return pipe(
    codePointsOf(trimmed),
    Arr.every((ch) => ch === markerOpt.value),
  );
};

const isTableOrEmpty = (line: string): boolean => {
  const trimmed = Str.trim(line);
  if (Str.isEmpty(trimmed) || Str.startsWith("|")(trimmed)) {
    return true;
  }
  const tree = parseMd(line);
  return (
    tree.children.length === SOLE_COUNT &&
    Option.exists(Arr.head(tree.children), (node) => node.type === "thematicBreak")
  );
};

const skipSpaces = (line: string, start: number): number => {
  let pos = start;
  while (pos < line.length && isSpaceChar(charAt(line, pos))) {
    pos += STEP;
  }
  return pos;
};

const skipCheckbox = (line: string, pos: number): number => {
  const rest = pipe(line, Str.slice(pos));
  if (Str.startsWith("[ ]")(rest) || Str.startsWith("[x]")(rest) || Str.startsWith("[X]")(rest)) {
    const after = skipSpaces(line, pos + RULE_MARK_SIZE);
    if (after > pos + RULE_MARK_SIZE) {
      return after;
    }
  }
  return pos;
};

const headingPrefixLength = (line: string, start: number): number => {
  const hashes = countLeadingChar(line, start, "#");
  const after = skipSpaces(line, hashes);
  if (inHeadingRange(hashes - start) && after > hashes) {
    return after;
  }
  return ABSENT_AMOUNT;
};

const orderedListPrefixLength = (line: string, start: number): number => {
  let digits = start;
  while (digits < line.length && isDigit(charAt(line, digits))) {
    digits += STEP;
  }
  const punct = charAt(line, digits);
  if (digits > start && (punct === "." || punct === ")")) {
    const after = skipSpaces(line, digits + ADJACENT_OFFSET);
    if (after > digits + ADJACENT_OFFSET) {
      return skipCheckbox(line, after);
    }
  }
  return ABSENT_AMOUNT;
};

const bulletOrStatusLength = (line: string, start: number, isBullet: boolean): number => {
  const after = skipSpaces(line, start + ADJACENT_OFFSET);
  if (after <= start + ADJACENT_OFFSET) {
    return ABSENT_AMOUNT;
  }
  if (isBullet) {
    return skipCheckbox(line, after);
  }
  return after;
};

const blockquotePrefixLength = (line: string, start: number): number => {
  if (isSpaceChar(charAt(line, start + ADJACENT_OFFSET))) {
    return start + ESCAPED_SIZE;
  }
  return start + ADJACENT_OFFSET;
};

const markerPrefixLength = (line: string, start: number, first: string): number => {
  if (first === ">") {
    return blockquotePrefixLength(line, start);
  }
  return bulletOrStatusLength(line, start, BULLET_CHARS.has(first));
};

const linePrefixLength = (line: string): number => {
  const start = skipSpaces(line, START_OFFSET);
  const first = charAt(line, start);
  if (STATUS_CHARS.has(first) || first === ">" || BULLET_CHARS.has(first)) {
    return markerPrefixLength(line, start, first);
  }
  if (start <= INDENT_LIMIT && first === "#") {
    return headingPrefixLength(line, start);
  }
  return orderedListPrefixLength(line, start);
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.markdown-syntax.line-step-result */
interface LineStepResult {
  readonly segment: ChunkSegment;
  readonly nextFence: Option.Option<string>;
}

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.markdown-syntax.line-context */
interface LineContext {
  readonly content: string;
  readonly ending: string;
  readonly hasNewline: boolean;
  readonly fence: Option.Option<string>;
  readonly direction: TranslateDirection;
}

const rawStep = (ctx: LineContext, nextFence: Option.Option<string>): LineStepResult => ({
  segment: { kind: "raw", content: `${ctx.content}${ctx.ending}` },
  nextFence,
});

const classifyOpenLine = (ctx: LineContext): LineStepResult => {
  const prefixLen = linePrefixLength(ctx.content);
  const body = pipe(ctx.content, Str.slice(prefixLen));
  if (!shouldTranslateLine(body, ctx.direction)) {
    return rawStep(ctx, ctx.fence);
  }
  const prefix = pipe(ctx.content, Str.slice(START_OFFSET, prefixLen));
  return {
    segment: { kind: "prose", prefix, body, hasNewline: ctx.hasNewline },
    nextFence: ctx.fence,
  };
};

const classifyFencedLine = (ctx: LineContext, openFence: string): LineStepResult => {
  let nextFence: Option.Option<string> = Option.some(openFence);
  if (isFenceClose(ctx.content, openFence)) {
    nextFence = Option.none();
  }
  return rawStep(ctx, nextFence);
};

const classifyLine = (ctx: LineContext): LineStepResult => {
  if (Option.isSome(ctx.fence)) {
    return classifyFencedLine(ctx, ctx.fence.value);
  }
  const opened = fenceMarkerOf(ctx.content);
  if (Option.isSome(opened)) {
    return rawStep(ctx, opened);
  }
  if (isTableOrEmpty(ctx.content)) {
    return rawStep(ctx, ctx.fence);
  }
  return classifyOpenLine(ctx);
};

const lineEndingOf = (endsWithCr: boolean, hasNewline: boolean): string => {
  let ending = "";
  if (endsWithCr) {
    ending = CR;
  }
  if (hasNewline) {
    return `${ending}${NEWLINE}`;
  }
  return ending;
};

const parseRawLine = (
  rawPart: string,
  hasNewline: boolean,
): { readonly content: string; readonly ending: string } => {
  const endsWithCr = Str.endsWith(CR)(rawPart);
  let content = rawPart;
  if (endsWithCr) {
    content = pipe(rawPart, Str.slice(START_OFFSET, -FINAL_OFFSET));
  }
  return { content, ending: lineEndingOf(endsWithCr, hasNewline) };
};

const processLineAt = (
  parts: readonly string[],
  idx: number,
  state: Readonly<{
    readonly fence: Option.Option<string>;
    readonly direction: TranslateDirection;
  }>,
): Option.Option<LineStepResult> => {
  const rawPart = Option.getOrElse(Arr.get(parts, idx), () => "");
  const isLast = idx === parts.length - FINAL_OFFSET;
  if (isLast && Str.isEmpty(rawPart)) {
    return Option.none();
  }
  const parsed = parseRawLine(rawPart, !isLast);
  return Option.some(
    classifyLine({
      ...parsed,
      hasNewline: !isLast,
      fence: state.fence,
      direction: state.direction,
    }),
  );
};

/** @internal */
export const segmentMarkdown = (
  input: string,
  initialFence: Option.Option<string>,
  direction: TranslateDirection,
): { readonly segments: readonly ChunkSegment[]; readonly fence: Option.Option<string> } => {
  const parts = Str.split(input, NEWLINE);
  const segments: ChunkSegment[] = [];
  let fence = initialFence;
  for (let idx = START_OFFSET; idx < parts.length; idx += STEP) {
    const stepOpt = processLineAt(parts, idx, { fence, direction });
    if (Option.isSome(stepOpt)) {
      segments.push(stepOpt.value.segment);
      fence = stepOpt.value.nextFence;
    }
  }
  return { segments, fence };
};
