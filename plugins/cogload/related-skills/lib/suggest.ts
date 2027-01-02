import { Array as Arr, Effect, Option, Schema, String as Str, pipe } from "effect";
import { parseFragment } from "parse5";
import type { DefaultTreeAdapterTypes } from "parse5";

import { rank } from "./bm25.ts";
import type { Hit } from "./bm25.ts";
import type { Listed } from "./catalog.ts";
import type { Skill } from "./docs.ts";

/** @hime5 cogload.related-skills.lib.suggest.policy */
const POLICY = { limit: 8, minimum: 12, ratio: 0.3 } as const;

/** @hime5 cogload.related-skills.lib.suggest.description-chars */
const DESCRIPTION_CHARS = 120;
/** @hime5 cogload.related-skills.lib.suggest.query-chars */
const QUERY_CHARS = 4000;
/** @hime5 cogload.related-skills.lib.suggest.absent-amount */
const ABSENT_AMOUNT = 0;

/** @hime5 cogload.related-skills.lib.suggest.harness-tags */
const HARNESS_TAGS: ReadonlySet<string> = new Set([
  "system-reminder",
  "system-note",
  "task-notification",
  "local-command-stdout",
]);
/** @hime5 cogload.related-skills.lib.suggest.spaces */
const SPACES = /\s+/gu;

/** @hime5 cogload.related-skills.lib.suggest.blank-when-absent */
const blankWhenAbsent = Schema.String.pipe(Schema.withDecodingDefaultKey(Effect.succeed("")));

/** @hime5 cogload.related-skills.lib.suggest.related-input-schema */
export const RelatedInputSchema = Schema.Struct({
  hook_event_name: blankWhenAbsent,
  prompt: blankWhenAbsent,
  cwd: blankWhenAbsent,
  session_id: blankWhenAbsent,
  transcript_path: blankWhenAbsent,
});

export type RelatedInput = typeof RelatedInputSchema.Type;

const collectVisibleText = (node: DefaultTreeAdapterTypes.ParentNode): readonly string[] => {
  const chunks: string[] = [];
  for (const child of node.childNodes) {
    if (child.nodeName === "#text" && "value" in child) {
      chunks.push(child.value);
    } else if ("tagName" in child && "childNodes" in child && !HARNESS_TAGS.has(child.tagName)) {
      chunks.push(...collectVisibleText(child));
    }
  }
  return chunks;
};

const promptWords = (prompt: string): string => {
  const chunks = collectVisibleText(parseFragment(prompt));
  return pipe(Arr.join(chunks, " "), Str.replaceAll(SPACES, " "), Str.trim);
};

/** @hime5 cogload.related-skills.lib.suggest.query */
export interface Query {
  readonly text: string;
}

const promptQuery = (input: Pick<RelatedInput, "prompt">): Option.Option<Query> =>
  pipe(
    Option.liftPredicate(promptWords(input.prompt), Str.isNonEmpty),
    Option.filter((prompt) => !Str.startsWith("/")(prompt)),
    Option.map((prompt): Query => ({ text: Str.takeLeft(prompt, QUERY_CHARS) })),
  );

export const queryOf = (
  input: Pick<RelatedInput, "hook_event_name" | "prompt">,
): Option.Option<Query> =>
  Option.flatMap(
    Option.liftPredicate(input, ({ hook_event_name: event }) => event === "UserPromptSubmit"),
    promptQuery,
  );

export const firstOfEachName = <Item extends Skill>(
  hits: readonly Hit<Item>[],
): readonly Hit<Item>[] =>
  Arr.dedupeWith(hits, (left, right) => left.item.name === right.item.name);

export const pick = <Item extends Skill>(
  skills: readonly Item[],
  query: Query,
  skip: (skill: Item) => boolean,
): readonly Hit<Item>[] => {
  const hits = pipe(
    rank(skills, query.text),
    Arr.filter((hit) => !skip(hit.item)),
    firstOfEachName,
  );
  const top = pipe(
    Arr.head(hits),
    Option.map((hit) => hit.score),
    Option.getOrElse(() => ABSENT_AMOUNT),
  );
  if (top < POLICY.minimum) {
    return [];
  }
  return pipe(
    hits,
    Arr.filter((hit) => hit.score >= top * POLICY.ratio),
    Arr.take(POLICY.limit),
  );
};

const shorten = (description: string): string => {
  const flat = pipe(description, Str.replaceAll(SPACES, " "), Str.trim);
  if (flat.length <= DESCRIPTION_CHARS) {
    return flat;
  }
  return `${Str.takeLeft(flat, DESCRIPTION_CHARS)}…`;
};

const linesOf = (hits: readonly Hit<Listed>[], described: ReadonlySet<string>): readonly string[] =>
  pipe(
    hits,
    Arr.filter((hit) => !described.has(hit.item.listed)),
    Arr.map((hit) => `- ${hit.item.listed}: ${shorten(hit.item.description)}`),
  );

const blockOf = (
  header: string,
  hits: readonly Hit<Listed>[],
  described: ReadonlySet<string>,
): readonly string[] => {
  if (Arr.isReadonlyArrayEmpty(hits)) {
    return [];
  }
  const names = pipe(
    hits,
    Arr.map((hit) => hit.item.listed),
    Arr.join(", "),
  );
  return [`${header}: ${names}`, ...linesOf(hits, described)];
};

export const contextOf = (hits: readonly Hit<Listed>[], described: ReadonlySet<string>): string => {
  const docs = pipe(
    hits,
    Arr.filter((hit) => Option.isSome(hit.item.owner)),
  );
  const skills = pipe(
    hits,
    Arr.filter((hit) => Option.isNone(hit.item.owner)),
  );
  return Arr.join(
    [
      ...blockOf("cogload（関係しそうなスキル。合えば Skill ツールで読む）", skills, described),
      ...blockOf("cogload（関係しそうな手順と資料。合えば Read で開く）", docs, new Set()),
    ],
    "\n",
  );
};
