import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Predicate,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";
import type { Link, Node, Parent } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";

import { linkTextOf } from "./markdown-syntax.ts";
import { codePointsOf } from "./text-units.ts";

/** @hime5 sarashina-equipment.hooks.lib.search-extract.min-candidates */
export const MIN_RERANK_CANDIDATES = 4;
/** @hime5 sarashina-equipment.hooks.lib.search-extract.max-candidates */
export const MAX_RERANK_CANDIDATES = 20;
/** @hime5 sarashina-equipment.hooks.lib.search-extract.max-snippet-chars */
const MAX_SNIPPET_CHARS = 400;
/** @hime5 sarashina-equipment.hooks.lib.search-extract.top-results */
export const TOP_RERANK_RESULTS = 8;
/** @hime5 sarashina-equipment.hooks.lib.search-extract.start-offset */
const START_OFFSET = 0;
/** @hime5 sarashina-equipment.hooks.lib.search-extract.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 sarashina-equipment.hooks.lib.search-extract.code-instruction */
export const CODE_RERANK_INSTRUCTION =
  "実装本体と型・関数の定義元を優先し、テストファイル・生成物・設定ファイルを後回しにする";
/** @hime5 sarashina-equipment.hooks.lib.search-extract.web-instruction */
export const WEB_RERANK_INSTRUCTION =
  "公式ドキュメント・仕様書・一次情報を優先し、要約記事や古い解説を後回しにする";

/** @hime5 sarashina-equipment.hooks.lib.search-extract.search-candidate */
export interface SearchCandidate {
  readonly id: string;
  readonly title: string;
  readonly snippet: string;
}

const truncate = (text: string): string => {
  const chars = codePointsOf(Str.trim(text));
  return Arr.join(Arr.take(chars, MAX_SNIPPET_CHARS), "");
};

/** @internal */
export const candidateLine = (candidate: SearchCandidate): string => {
  if (Str.isNonEmpty(candidate.snippet)) {
    return `${candidate.title}\n${candidate.snippet}`;
  }
  return candidate.title;
};

const toFileCandidates = (files: readonly string[]): readonly SearchCandidate[] =>
  pipe(
    files,
    Arr.map(Str.trim),
    Arr.filter(Str.isNonEmpty),
    Arr.dedupe,
    Arr.map((file): SearchCandidate => ({ id: file, title: file, snippet: "" })),
  );

const parseNonEmptyGrepLine = (
  trimmed: string,
): Option.Option<{ readonly file: string; readonly rest: string }> => {
  const colonOpt = Str.indexOf(":")(trimmed);
  if (Option.isNone(colonOpt) || colonOpt.value <= START_OFFSET) {
    return Option.some({ file: trimmed, rest: "" });
  }
  const prefix = pipe(trimmed, Str.slice(START_OFFSET, colonOpt.value));
  if (prefix === "http" || prefix === "https") {
    return Option.none();
  }
  const rest = pipe(trimmed, Str.slice(colonOpt.value + ADJACENT_OFFSET));
  return Option.some({
    file: prefix,
    rest: Str.trim(rest),
  });
};

const parseGrepLineFile = (
  line: string,
): Option.Option<{ readonly file: string; readonly rest: string }> => {
  const trimmed = Str.trim(line);
  if (Str.isEmpty(trimmed)) {
    return Option.none();
  }
  return parseNonEmptyGrepLine(trimmed);
};

const extractFromGrepString = (text: string): readonly SearchCandidate[] => {
  const groups = new Map<string, string[]>();
  for (const line of Str.split(text, "\n")) {
    const parsed = parseGrepLineFile(line);
    if (Option.isSome(parsed)) {
      const list = groups.getOrInsertComputed(parsed.value.file, () => []);
      if (Str.isNonEmpty(parsed.value.rest)) {
        list.push(parsed.value.rest);
      }
    }
  }
  return pipe(
    [...groups.entries()],
    Arr.map(([file, snippets]): SearchCandidate => ({
      id: file,
      title: file,
      snippet: truncate(Arr.join(snippets, " | ")),
    })),
  );
};

const extractFromFilenames = (value: unknown): readonly SearchCandidate[] => {
  if (!Arr.isArray(value)) {
    return [];
  }
  return toFileCandidates(pipe(value, Arr.filter(Predicate.isString)));
};

const asRecord = (value: unknown): Option.Option<Readonly<Record<string, unknown>>> => {
  if (Predicate.isReadonlyObject(value) && !Arr.isArray(value)) {
    return Option.some(value);
  }
  return Option.none();
};

const stringField = (record: Readonly<Record<string, unknown>>, key: string): string => {
  const found = Rec.get(record, key);
  if (Option.isSome(found) && Predicate.isString(found.value)) {
    return found.value;
  }
  return "";
};

const extractGrepCandidates = (response: unknown): readonly SearchCandidate[] => {
  if (Predicate.isString(response)) {
    return extractFromGrepString(response);
  }
  const recordOpt = asRecord(response);
  if (Option.isNone(recordOpt)) {
    return [];
  }
  const content = stringField(recordOpt.value, "content");
  if (Str.isNonEmpty(Str.trim(content))) {
    return extractFromGrepString(content);
  }
  const filenames = Rec.get(recordOpt.value, "filenames").pipe(Option.getOrUndefined);
  return extractFromFilenames(filenames);
};

const extractGlobCandidates = (response: unknown): readonly SearchCandidate[] => {
  if (Predicate.isString(response)) {
    return toFileCandidates(Str.split(response, "\n"));
  }
  if (Arr.isArray(response)) {
    return extractFromFilenames(response);
  }
  const recordOpt = asRecord(response);
  if (Option.isSome(recordOpt)) {
    const filenames = Rec.get(recordOpt.value, "filenames").pipe(Option.getOrNull);
    return extractFromFilenames(filenames);
  }
  return [];
};

const isParentNode = (node: Node): node is Parent => "children" in node;
const isLinkNode = (node: Node): node is Link => node.type === "link";

const collectLinks = (node: Node): readonly SearchCandidate[] => {
  if (isLinkNode(node)) {
    const trimmed = Str.trim(linkTextOf(node));
    let title = node.url;
    if (Str.isNonEmpty(trimmed)) {
      title = trimmed;
    }
    return [{ id: node.url, title, snippet: node.url }];
  }
  if (isParentNode(node)) {
    return pipe(node.children, Arr.flatMap(collectLinks));
  }
  return [];
};

const pickSnippet = (record: Readonly<Record<string, unknown>>): string => {
  const snippet = stringField(record, "snippet");
  if (Str.isNonEmpty(snippet)) {
    return snippet;
  }
  return stringField(record, "description");
};

const formatWebSnippet = (url: string, snippet: string): string => {
  if (Str.isEmpty(snippet)) {
    return truncate(url);
  }
  if (Str.isEmpty(url)) {
    return truncate(snippet);
  }
  return truncate(`${url} ${snippet}`);
};

const pickFirstNonEmpty = (primary: string, fallback: string): string => {
  if (Str.isNonEmpty(primary)) {
    return primary;
  }
  return fallback;
};

const candidateFromObject = (item: unknown): Option.Option<SearchCandidate> => {
  const recordOpt = asRecord(item);
  if (Option.isNone(recordOpt)) {
    return Option.none();
  }
  const url = stringField(recordOpt.value, "url");
  const title = pickFirstNonEmpty(stringField(recordOpt.value, "title"), url);
  const id = pickFirstNonEmpty(url, title);
  if (Str.isEmpty(Str.trim(id))) {
    return Option.none();
  }
  return Option.some({
    id,
    title: pickFirstNonEmpty(Str.trim(title), id),
    snippet: formatWebSnippet(url, pickSnippet(recordOpt.value)),
  });
};

const dedupeCandidates = (items: readonly SearchCandidate[]): readonly SearchCandidate[] =>
  Arr.dedupeWith(items, (left, right) => left.id === right.id);

const nestedContentOf = (item: unknown): readonly SearchCandidate[] => {
  const recOpt = asRecord(item);
  if (Option.isNone(recOpt)) {
    return [];
  }
  const contentOpt = Rec.get(recOpt.value, "content");
  if (Option.isNone(contentOpt) || !Arr.isArray(contentOpt.value)) {
    return [];
  }
  return pipe(
    contentOpt.value,
    Arr.flatMap((sub) => Option.toArray(candidateFromObject(sub))),
  );
};

const extractNestedResults = (results: readonly unknown[]): readonly SearchCandidate[] => {
  const direct = pipe(
    results,
    Arr.flatMap((item) => Option.toArray(candidateFromObject(item))),
  );
  if (Arr.isReadonlyArrayNonEmpty(direct)) {
    return dedupeCandidates(direct);
  }
  const nested = pipe(results, Arr.flatMap(nestedContentOf));
  if (Arr.isReadonlyArrayNonEmpty(nested)) {
    return dedupeCandidates(nested);
  }
  return [];
};

const extractWebFromObject = (
  record: Readonly<Record<string, unknown>>,
): readonly SearchCandidate[] => {
  const resultsOpt = Rec.get(record, "results");
  if (Option.isSome(resultsOpt) && Arr.isArray(resultsOpt.value)) {
    const fromResults = extractNestedResults(resultsOpt.value);
    if (Arr.isReadonlyArrayNonEmpty(fromResults)) {
      return fromResults;
    }
  }
  const content = stringField(record, "content");
  if (Str.isNonEmpty(content)) {
    return dedupeCandidates(collectLinks(fromMarkdown(content)));
  }
  return [];
};

const extractWebSearchCandidates = (response: unknown): readonly SearchCandidate[] => {
  if (Predicate.isString(response)) {
    return dedupeCandidates(collectLinks(fromMarkdown(response)));
  }
  if (Arr.isArray(response)) {
    return pipe(
      response,
      Arr.flatMap((item) => Option.toArray(candidateFromObject(item))),
    );
  }
  const recordOpt = asRecord(response);
  if (Option.isSome(recordOpt)) {
    return extractWebFromObject(recordOpt.value);
  }
  return [];
};

/** @internal */
export const extractSearchCandidates = (
  toolName: string,
  response: unknown,
): readonly SearchCandidate[] => {
  if (toolName === "Grep") {
    return extractGrepCandidates(response);
  }
  if (toolName === "Glob") {
    return extractGlobCandidates(response);
  }
  if (toolName === "WebSearch") {
    return extractWebSearchCandidates(response);
  }
  return [];
};

/** @internal */
export const extractSearchQuery = (toolName: string, toolInput: unknown): string => {
  const recordOpt = asRecord(toolInput);
  if (Option.isNone(recordOpt)) {
    return "";
  }
  if (toolName === "WebSearch") {
    return Str.trim(stringField(recordOpt.value, "query"));
  }
  const pattern = Str.trim(stringField(recordOpt.value, "pattern"));
  const searchPath = Str.trim(stringField(recordOpt.value, "path"));
  return pipe([pattern, searchPath], Arr.filter(Str.isNonEmpty), Arr.join(" "));
};

/** @internal */
export const rerankInstructionFor = (toolName: string): string => {
  if (toolName === "WebSearch") {
    return WEB_RERANK_INSTRUCTION;
  }
  return CODE_RERANK_INSTRUCTION;
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.search-extract.transcript-message-schema */
const TranscriptMessageSchema = Schema.Struct({ content: Schema.Unknown });
/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.search-extract.transcript-line-schema */
const TranscriptLineSchema = Schema.fromJsonString(
  Schema.Struct({
    type: Schema.optional(Schema.String),
    isMeta: Schema.optional(Schema.Boolean),
    message: Schema.optional(TranscriptMessageSchema),
  }),
);
const decodeTranscriptLine = Schema.decodeUnknownOption(TranscriptLineSchema);

const textPartOf = (part: unknown): readonly string[] => {
  const recOpt = asRecord(part);
  if (Option.isNone(recOpt) || stringField(recOpt.value, "type") !== "text") {
    return [];
  }
  const text = stringField(recOpt.value, "text");
  if (Str.isNonEmpty(text)) {
    return [text];
  }
  return [];
};

const extractMessageText = (content: unknown): string => {
  if (Predicate.isString(content)) {
    return Str.trim(content);
  }
  if (!Arr.isArray(content)) {
    return "";
  }
  return pipe(content, Arr.flatMap(textPartOf), Arr.join(" "), Str.trim);
};

const textFromParsedLine = (parsed: typeof TranscriptLineSchema.Type): Option.Option<string> => {
  if (parsed.type !== "user" || parsed.isMeta === true) {
    return Option.none();
  }
  const text = Option.fromUndefinedOr(parsed.message).pipe(
    Option.map((msg) => extractMessageText(msg.content)),
    Option.filter(Str.isNonEmpty),
    Option.map(truncate),
  );
  return text;
};

const promptFromLine = (raw: string): Option.Option<string> => {
  if (Str.isEmpty(Str.trim(raw))) {
    return Option.none();
  }
  return Option.flatMap(decodeTranscriptLine(raw), textFromParsedLine);
};

/** @internal */
export const readLatestUserPrompt = Effect.fn(function* readLatestUserPrompt(
  transcriptPath: string,
) {
  const fs = yield* FileSystem.FileSystem;
  const content = yield* fs
    .readFileString(transcriptPath)
    .pipe(Effect.tapError(Effect.logDebug), Effect.option);
  if (Option.isNone(content)) {
    return "";
  }
  const lines = Arr.reverse(Str.split(content.value, "\n"));
  const found = Arr.findFirst(lines, promptFromLine);
  return Option.getOrElse(found, () => "");
});
