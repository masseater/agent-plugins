import { jsonParsed } from "./backend.js";
import { hasDocumentCommand, isIdentChar, isIdentStart } from "./output-classify-command.js";
import { DIFF_HEADS, MARKUP_HEADS } from "./output-classify-tables.js";
import { Array as Arr, Option, String as Str, pipe } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-output-classify-markup.one */
const ONE = 1;
/** @hime5 cc-jev-pruner.hooks-output-classify-markup.two */
const TWO = 2;
/** @hime5 cc-jev-pruner.hooks-output-classify-markup.min-tag-length */
const MIN_TAG_LENGTH = 3;

const parsesAsJson = (output: string): boolean => Option.isSome(jsonParsed(output));

const charAt = (text: string, pos: number): string => Option.getOrElse(Str.at(pos)(text), () => "");

const isTagNameChar = (ch: string): boolean =>
  isIdentChar(ch) || ch === ":" || ch === "." || ch === "-";

const isTagEnd = (head: string, pos: number, ch: string): boolean =>
  ch === " " ||
  ch === "\t" ||
  ch === "\n" ||
  ch === "\r" ||
  ch === ">" ||
  Str.startsWith("/>", pos)(head);

const looksMarkupTag = (head: string): boolean => {
  if (!Str.startsWith("<")(head) || head.length < MIN_TAG_LENGTH) {
    return false;
  }
  if (!isIdentStart(charAt(head, ONE))) {
    return false;
  }
  let pos = TWO;
  while (pos < head.length && isTagNameChar(charAt(head, pos))) {
    pos += ONE;
  }
  return pos < head.length && isTagEnd(head, pos, charAt(head, pos));
};

const hasDiffLine = (output: string): boolean =>
  pipe(
    Str.split("\n")(output),
    Arr.some((line) =>
      pipe(
        DIFF_HEADS,
        Arr.some((prefix) => Str.startsWith(prefix)(line)),
      ),
    ),
  );

const looksMarkup = (head: string, output: string): boolean =>
  pipe(
    MARKUP_HEADS,
    Arr.some((prefix) => Str.startsWith(prefix)(head)),
  ) ||
  looksMarkupTag(head) ||
  hasDiffLine(output);

export const looksStructured = (command: string, output: string): boolean => {
  const head = Str.trimStart(output);
  const jsonHead = Str.startsWith("{")(head) || Str.startsWith("[")(head);
  if (jsonHead && parsesAsJson(output)) {
    return true;
  }
  return looksMarkup(head, output) || hasDocumentCommand(command);
};
