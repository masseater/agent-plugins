import { isIdentChar } from "./output-classify-command.js";
import {
  Array as Arr,
  Number as Num,
  Option,
  Record as Rec,
  String as Str,
  pipe,
} from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.start-offset */
const START_OFFSET = 0;

/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.empty-size */
const EMPTY_SIZE = 0;

/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.absent-amount */
const ABSENT_AMOUNT = 0;
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.step */
const STEP = 1;

/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.smallest-count */
const SMALLEST_COUNT = 1;

/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.passed-count */
const PASSED_COUNT = 1;

/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.adjacent-offset */
const ADJACENT_OFFSET = 1;
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.brackets-size */
const BRACKETS_SIZE = 2;
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.head-chars */
const HEAD_CHARS = 512;
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.max-heading-level */
const MAX_HEADING_LEVEL = 6;
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.min-rule-length */
const MIN_RULE_LENGTH = 3;
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.min-address-digits */
const MIN_ADDRESS_DIGITS = 4;
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.byte-digits */
const BYTE_DIGITS = 2;

/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.export-keyword */
const EXPORT = "export";
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.async-keyword */
const ASYNC = "async";
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.fences */
const FENCES = ["```", "~~~"] as const;
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.help-heads */
const HELP_HEADS = ["Help on class", "Help on function", "Help on module"] as const;
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.doc-headings */
const DOC_HEADINGS: ReadonlySet<string> = new Set(["Parameters", "Returns", "Examples"]);
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.declaration-keywords */
const DECLARATION_KEYWORDS = ["function", "class", "def"] as const;
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.binding-keywords */
const BINDING_KEYWORDS = ["const", "let", "var"] as const;
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.c-qualifiers */
const C_QUALIFIERS: ReadonlySet<string> = new Set(["static", "inline", "const"]);
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.import-heads */
const IMPORT_HEADS = ["import", "from"] as const;
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.c-heads */
const C_HEADS = [
  "static",
  "inline",
  "const",
  "void",
  "int",
  "char",
  "float",
  "double",
  "bool",
] as const;
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.c-types */
const C_TYPES: ReadonlySet<string> = new Set(["void", "int", "char", "float", "double", "bool"]);

const charAt = (text: string, at: number): string => text[at] ?? "";

const runEnd = (text: string, from: number, keep: (ch: string) => boolean): number => {
  let at = from;
  while (at < text.length && keep(charAt(text, at))) {
    at += STEP;
  }
  return at;
};

const wordsOf = (text: string): readonly string[] =>
  pipe(
    Str.replaceAll("\t", " ")(Str.slice(START_OFFSET, HEAD_CHARS)(text)),
    Str.split(" "),
    Arr.filter((word) => Str.isNonEmpty(word)),
  );

const isDigit = (ch: string): boolean => ch >= "0" && ch <= "9";

const isLetter = (ch: string): boolean => (ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z");

const isHexDigit = (ch: string): boolean =>
  isDigit(ch) || (ch >= "a" && ch <= "f") || (ch >= "A" && ch <= "F");

const isModuleChar = (ch: string): boolean => isIdentChar(ch) || ch === ".";

const isKeyChar = (ch: string): boolean => isIdentChar(ch) || ch === "-";

const isAll = (text: string, test: (ch: string) => boolean): boolean =>
  runEnd(text, START_OFFSET, test) === text.length;

const startsWithAny = (text: string, heads: readonly string[]): boolean =>
  pipe(
    heads,
    Arr.some((head) => Str.startsWith(head)(text)),
  );

const startsIdent = (text: string): boolean => isIdentChar(charAt(text, START_OFFSET));

const dropPrefix = (text: string, prefix: string): string => {
  if (Str.startsWith(prefix)(text)) {
    return Str.slice(prefix.length)(text);
  }
  return text;
};

const dropWord = (text: string, word: string): Option.Option<string> => {
  if (!Str.startsWith(word)(text)) {
    return Option.none();
  }
  const rest = Str.slice(word.length)(text);
  if (Str.trimStart(rest).length < rest.length) {
    return Option.some(Str.trimStart(rest));
  }
  return Option.none();
};

const dropOptional =
  (word: string) =>
  (text: string): string =>
    pipe(
      dropWord(text, word),
      Option.getOrElse(() => text),
    );

const dropAny =
  (words: readonly string[]) =>
  (text: string): Option.Option<string> =>
    pipe(
      words,
      Arr.findFirst((word) => dropWord(text, word)),
    );

const isMarkdownHeading = (line: string): boolean => {
  const hashes = runEnd(line, START_OFFSET, (ch) => ch === "#");
  const rest = Str.slice(hashes)(line);
  return (
    Num.between({ minimum: SMALLEST_COUNT, maximum: MAX_HEADING_LEVEL })(hashes) &&
    Str.startsWith(" ")(rest) &&
    Str.isNonEmpty(Str.trim(rest))
  );
};

const isFence = (line: string): boolean => startsWithAny(line, FENCES);

const isHelpHeading = (line: string): boolean => startsWithAny(line, HELP_HEADS);

const isDocHeading = (line: string): boolean => {
  if (Str.startsWith("|")(line)) {
    return DOC_HEADINGS.has(Str.trim(Str.slice(PASSED_COUNT)(line)));
  }
  return DOC_HEADINGS.has(Str.trimEnd(line));
};

const isDeclaration = (line: string): boolean =>
  pipe(
    dropOptional(EXPORT)(line),
    dropOptional(ASYNC),
    dropAny(DECLARATION_KEYWORDS),
    Option.exists((rest) => startsIdent(rest)),
  );

const isBound = (rest: string): boolean => {
  const nameEnd = runEnd(rest, START_OFFSET, isIdentChar);
  const after = Str.trimStart(Str.slice(nameEnd)(rest));
  return nameEnd > EMPTY_SIZE && (Str.startsWith("=")(after) || Str.startsWith(":")(after));
};

const isBinding = (line: string): boolean =>
  pipe(
    dropOptional(EXPORT)(line),
    dropAny(BINDING_KEYWORDS),
    Option.exists((rest) => isBound(rest)),
  );

const isImport = (line: string): boolean => {
  if (!startsWithAny(line, IMPORT_HEADS)) {
    return false;
  }
  const [first, second = "", third = ""] = wordsOf(line);
  if (first === "import") {
    return Str.isNonEmpty(second);
  }
  return (
    first === "from" &&
    Str.isNonEmpty(second) &&
    isAll(second, isModuleChar) &&
    Str.startsWith("import")(third)
  );
};

const isInclude = (line: string): boolean => {
  if (!Str.startsWith("#include")(line)) {
    return false;
  }
  const rest = Str.trimStart(Str.slice("#include".length)(line));
  return Str.startsWith("<")(rest) || Str.startsWith('"')(rest);
};

const opensCall = (text: string): boolean => {
  const nameEnd = runEnd(text, START_OFFSET, isIdentChar);
  return nameEnd > EMPTY_SIZE && Str.startsWith("(")(Str.trimStart(Str.slice(nameEnd)(text)));
};

const isCDeclaration = (line: string): boolean => {
  if (!startsWithAny(line, C_HEADS)) {
    return false;
  }
  const rest = pipe(
    wordsOf(line),
    Arr.dropWhile((word) => C_QUALIFIERS.has(word)),
  );
  return (
    pipe(
      Arr.head(rest),
      Option.exists((word) => C_TYPES.has(word)),
    ) && opensCall(pipe(Arr.drop(rest, PASSED_COUNT), Arr.join(" ")))
  );
};

const isMnemonic = (word: string): boolean =>
  isLetter(charAt(word, START_OFFSET)) && isAll(Str.slice(PASSED_COUNT)(word), isModuleChar);

const isByte = (word: string): boolean => word.length === BYTE_DIGITS && isAll(word, isHexDigit);

const hasMnemonic = (words: readonly string[]): boolean => {
  const bytes = pipe(
    words,
    Arr.takeWhile((word) => isByte(word)),
  ).length;
  return pipe(
    Arr.range(START_OFFSET, bytes),
    Arr.some(
      (skipped) =>
        skipped + ADJACENT_OFFSET < words.length &&
        pipe(
          Arr.get(words, skipped),
          Option.exists((word) => isMnemonic(word)),
        ),
    ),
  );
};

const isDisassembly = (line: string): boolean => {
  const address = dropPrefix(line, "0x");
  const digitsEnd = runEnd(address, START_OFFSET, isHexDigit);
  const rest = Str.slice(digitsEnd)(address);
  if (digitsEnd < MIN_ADDRESS_DIGITS || !Str.startsWith(":")(rest)) {
    return false;
  }
  const operands = Str.slice(PASSED_COUNT)(rest);
  return Str.trimStart(operands).length < operands.length && hasMnemonic(wordsOf(operands));
};

const isSymbolHeader = (line: string, digitsEnd: number): boolean => {
  const rest = Str.slice(digitsEnd)(line);
  const label = Str.trimStart(rest);
  if (label.length === rest.length || !Str.startsWith("<")(label)) {
    return false;
  }
  const closed = Str.trimEnd(label);
  const name = Str.slice(PASSED_COUNT, closed.length - BRACKETS_SIZE)(closed);
  return Str.endsWith(">:")(closed) && Str.isNonEmpty(name) && !Str.includes(">")(name);
};

const isAddressLine = (line: string): boolean => {
  const address = dropPrefix(line, "0x");
  if (!isHexDigit(charAt(address, MIN_ADDRESS_DIGITS - ADJACENT_OFFSET))) {
    return false;
  }
  const digitsEnd = runEnd(address, START_OFFSET, isHexDigit);
  const after = charAt(address, digitsEnd);
  if (after === ":") {
    return isDisassembly(line);
  }
  return address === line && (after === " " || after === "\t") && isSymbolHeader(line, digitsEnd);
};

const isFrontMatter = (line: string, next: string): boolean => {
  if (line !== "---" && line !== "---\r") {
    return false;
  }
  const keyEnd = runEnd(next, START_OFFSET, isKeyChar);
  return keyEnd > EMPTY_SIZE && Str.startsWith(":")(Str.slice(keyEnd)(next));
};

const isRuleLine = (text: string): boolean => {
  const mark = charAt(text, START_OFFSET);
  if (mark !== "=" && mark !== "-") {
    return false;
  }
  const ruleEnd = runEnd(text, START_OFFSET, (ch) => ch === mark);
  return ruleEnd >= MIN_RULE_LENGTH && Str.isEmpty(Str.trim(Str.slice(ruleEnd)(text)));
};

const isSetext = (line: string, next: string): boolean =>
  isRuleLine(next) && Str.isNonEmpty(Str.trim(charAt(line, START_OFFSET)));

/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.keyword-heads */
const KEYWORD_HEADS: ReadonlyMap<string, readonly string[]> = new Map(
  pipe(
    [EXPORT, ASYNC, ...DECLARATION_KEYWORDS, ...BINDING_KEYWORDS, ...IMPORT_HEADS, ...C_HEADS],
    Arr.groupBy((keyword) => charAt(keyword, START_OFFSET)),
    Rec.toEntries,
  ),
);
/** @hime5 cc-jev-pruner.hooks-bash-retention-reference.no-heads */
const NO_HEADS: readonly string[] = [];

const startsWithWord = (text: string, word: string): boolean =>
  Str.startsWith(word)(text) && !isIdentChar(charAt(text, word.length));

const startsKeyword = (bare: string): boolean => {
  const heads = KEYWORD_HEADS.get(charAt(bare, START_OFFSET)) ?? NO_HEADS;
  return (
    heads.length > EMPTY_SIZE &&
    pipe(
      heads,
      Arr.some((head) => startsWithWord(bare, head)),
    )
  );
};

const isFlushReference = (head: string): boolean => {
  const initial = charAt(head, START_OFFSET);
  if (initial === "#") {
    return isMarkdownHeading(head);
  }
  if (initial === "`" || initial === "~") {
    return isFence(head);
  }
  return initial === "H" && isHelpHeading(head);
};

const isKeywordReference = (bare: string): boolean =>
  startsKeyword(bare) &&
  (isDeclaration(bare) || isBinding(bare) || isImport(bare) || isCDeclaration(bare));

const isDocInitial = (initial: string): boolean =>
  initial === "|" || initial === "P" || initial === "R" || initial === "E";

const isIndentedReference = (bare: string): boolean => {
  const initial = charAt(bare, START_OFFSET);
  return (
    isKeywordReference(bare) ||
    (isDocInitial(initial) && isDocHeading(bare)) ||
    (initial === "#" && isInclude(bare)) ||
    (isHexDigit(initial) && isAddressLine(bare))
  );
};

const headOf = (line: string): string => {
  if (line.length <= HEAD_CHARS) {
    return line;
  }
  return Str.slice(START_OFFSET, HEAD_CHARS)(line);
};

const isReferenceLine = (line: string, next: string): boolean => {
  const head = headOf(line);
  return (
    isFlushReference(head) ||
    isIndentedReference(Str.trimStart(head)) ||
    isFrontMatter(head, next) ||
    isSetext(head, next)
  );
};

const isNotColon = (ch: string): boolean => ch !== ":";

const closingColon = (line: string, colon: number): number => {
  const digitsEnd = runEnd(line, colon + ADJACENT_OFFSET, isDigit);
  if (digitsEnd > colon + ADJACENT_OFFSET && charAt(line, digitsEnd) === ":") {
    return digitsEnd;
  }
  return colon;
};

const locationEnd = (line: string): number => {
  if (!Str.includes(":")(line)) {
    return ABSENT_AMOUNT;
  }
  let colon = runEnd(line, START_OFFSET, isNotColon);
  while (colon < line.length) {
    const first = closingColon(line, colon);
    if (first > colon) {
      return closingColon(line, first) + ADJACENT_OFFSET;
    }
    colon = runEnd(line, colon + ADJACENT_OFFSET, isNotColon);
  }
  return ABSENT_AMOUNT;
};

const numberingEnd = (line: string): number => {
  if (!Str.includes("\t")(line)) {
    return ABSENT_AMOUNT;
  }
  const bare = Str.trimStart(line);
  const digitsEnd = runEnd(bare, START_OFFSET, isDigit);
  const tabAt = line.length - bare.length + digitsEnd;
  if (digitsEnd > EMPTY_SIZE && charAt(line, tabAt) === "\t") {
    return tabAt + ADJACENT_OFFSET;
  }
  return ABSENT_AMOUNT;
};

const prefixEnd = (line: string): number => {
  const located = locationEnd(line);
  if (located > EMPTY_SIZE) {
    return located;
  }
  return numberingEnd(line);
};

const stripLinePrefix = (line: string): string => {
  const end = prefixEnd(line);
  if (end === EMPTY_SIZE) {
    return line;
  }
  return Str.trimStart(Str.slice(end)(line));
};

export const looksReference = (text: string): boolean => {
  const lines = Str.split("\n")(text);
  let line = stripLinePrefix(lines[START_OFFSET]);
  for (let at = START_OFFSET; at < lines.length; at += STEP) {
    const next = stripLinePrefix(lines[at + ADJACENT_OFFSET] ?? "");
    if (isReferenceLine(line, next)) {
      return true;
    }
    line = next;
  }
  return false;
};
