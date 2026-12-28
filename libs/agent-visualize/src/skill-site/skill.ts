import { SKILL_FILE } from "@r_masseater/glossary";
import { Effect, Option, Record as Rec, Schema, String as Str, pipe } from "effect";
import { fromFiles } from "effect/ai/Skill";
import type { Frontmatter } from "effect/ai/Skill";

/** @hime5 agent-visualize.skill-site.skill.reference */
export interface Reference {
  readonly file: string;
  readonly text: string;
}

/** @hime5 agent-visualize.skill-site.skill.skill */
export interface Skill {
  readonly name: string;
  readonly description: string;
  readonly type: Option.Option<string>;
  readonly libraryVersion: Option.Option<string>;
  readonly requires: readonly string[];
  readonly sources: readonly string[];
  readonly text: string;
  readonly body: string;
  readonly references: readonly Reference[];
}

const taggedError = Schema.TaggedError;

export class SkillFormatError extends taggedError<
  SkillFormatError,
  { readonly brand: unique symbol }
>()("SkillFormatError", { skill: Schema.String, reason: Schema.String }) {}

/** @hime5 agent-visualize.skill-site.skill.whitespace */
const WHITESPACE = /\s+/gu;

const decodeText = Schema.decodeUnknownOption(Schema.String);

const decodeList = Schema.decodeUnknownOption(Schema.Array(Schema.String));

const textField = (frontmatter: Frontmatter, key: string): Option.Option<string> =>
  pipe(
    Option.fromUndefinedOr(frontmatter.metadata),
    Option.flatMap(Rec.get(key)),
    Option.orElse(() => pipe(Rec.get(frontmatter, key), Option.flatMap(decodeText))),
  );

const listField = (frontmatter: Frontmatter, key: string): readonly string[] =>
  pipe(
    Rec.get(frontmatter, key),
    Option.flatMap(decodeList),
    Option.getOrElse(() => []),
  );

export const readSkill = Effect.fn(function* readSkill(
  input: Readonly<{ name: string; text: string; references: readonly Reference[] }>,
) {
  const { frontmatter, instructions } = yield* fromFiles({ [SKILL_FILE]: input.text }).pipe(
    Effect.mapError(({ message }) => SkillFormatError.make({ skill: input.name, reason: message })),
  );
  return {
    name: input.name,
    description: pipe(frontmatter.description, Str.replaceAll(WHITESPACE, " "), Str.trim),
    type: textField(frontmatter, "type"),
    libraryVersion: textField(frontmatter, "library_version"),
    requires: listField(frontmatter, "requires"),
    sources: listField(frontmatter, "sources"),
    text: input.text,
    body: instructions,
    references: input.references,
  } satisfies Skill;
});
