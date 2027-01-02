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

const decodeText = Schema.decodeUnknownEffect(Schema.String);

const decodeList = Schema.decodeUnknownEffect(Schema.Array(Schema.String));

const unreadable =
  (skill: string, key: string) =>
  ({ message }: Schema.SchemaError): SkillFormatError =>
    SkillFormatError.make({ skill, reason: `${key}: ${message}` });

const writtenField = (frontmatter: Frontmatter, key: string): Option.Option<unknown> =>
  pipe(Rec.get(frontmatter, key), Option.flatMap(Option.fromNullishOr));

const textField = Effect.fn(function* textField(
  skill: string,
  frontmatter: Frontmatter,
  key: string,
) {
  const nested = pipe(Option.fromUndefinedOr(frontmatter.metadata), Option.flatMap(Rec.get(key)));
  return yield* nested.pipe(
    Option.orElse(() => writtenField(frontmatter, key)),
    Option.match({
      onNone: () => Effect.succeedNone,
      onSome: (value) =>
        decodeText(value).pipe(Effect.asSome, Effect.mapError(unreadable(skill, key))),
    }),
  );
});

const listField = Effect.fn(function* listField(
  skill: string,
  frontmatter: Frontmatter,
  key: string,
) {
  return yield* Option.match(writtenField(frontmatter, key), {
    onNone: () => Effect.succeed<readonly string[]>([]),
    onSome: (value) => decodeList(value).pipe(Effect.mapError(unreadable(skill, key))),
  });
});

export const readSkill = Effect.fn(function* readSkill(
  input: Readonly<{ name: string; text: string; references: readonly Reference[] }>,
) {
  const { frontmatter, instructions } = yield* fromFiles({ [SKILL_FILE]: input.text }).pipe(
    Effect.mapError(({ message }) => SkillFormatError.make({ skill: input.name, reason: message })),
  );
  return {
    name: input.name,
    description: pipe(frontmatter.description, Str.replaceAll(WHITESPACE, " "), Str.trim),
    type: yield* textField(input.name, frontmatter, "type"),
    libraryVersion: yield* textField(input.name, frontmatter, "library_version"),
    requires: yield* listField(input.name, frontmatter, "requires"),
    sources: yield* listField(input.name, frontmatter, "sources"),
    text: input.text,
    body: instructions,
    references: input.references,
  } satisfies Skill;
});
