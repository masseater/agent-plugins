import { Array as Arr, Option, Predicate, Schema, String as Str } from "effect";

import { STYLE_SKILL } from "#/hooks/lib/style-skill.ts";
import { fieldsOf } from "#/hooks/lib/tool-call.ts";

/** @hime5 mstyle.hooks.lib.require-style.style-reason */
export const STYLE_REASON = `${STYLE_SKILL} スキルを読むこと。`;

/** @hime5 mstyle.hooks.lib.require-style.skill-tools */
const SKILL_TOOLS = new Set(["Skill", "lookup_skill", "lookup_skills"]);

/** @hime5 mstyle.hooks.lib.require-style.reply-tools */
const REPLY_TOOLS = "mcp__hearthbot__";

/** @hime5 mstyle.hooks.lib.require-style.qualified-suffix */
const QUALIFIED_SUFFIX = `:${STYLE_SKILL}`;

/** @hime5 mstyle.hooks.lib.require-style.skill-list */
const SkillList = Schema.Array(Schema.String);

const decodeSkillList = Schema.decodeUnknownOption(SkillList);

/** @hime5 mstyle.hooks.lib.require-style.start-index */
const START_INDEX = 0;

const singleSkill = (value: unknown): readonly string[] =>
  Option.toArray(Option.liftPredicate(value, Predicate.isString));

const manySkills = (value: unknown): readonly string[] =>
  Option.getOrElse(decodeSkillList(value), (): readonly string[] => []);

const skillNamesIn = (toolInput: unknown): readonly string[] => {
  const fields = fieldsOf(toolInput);
  return [
    ...singleSkill(fields["skill"]),
    ...singleSkill(fields["skill_name"]),
    ...manySkills(fields["skills"]),
    ...manySkills(fields["skill_names"]),
  ];
};

const isStyleSkill = (skill: string): boolean => {
  if (skill === STYLE_SKILL) {
    return true;
  }
  if (!Str.endsWith(QUALIFIED_SUFFIX)(skill)) {
    return false;
  }
  const namespace = Str.slice(START_INDEX, -QUALIFIED_SUFFIX.length)(skill);
  return (
    Str.isNonEmpty(namespace) && !Str.includes(":")(namespace) && !Str.includes(" ")(namespace)
  );
};

export const readsStyleNow = (toolName: string, toolInput: unknown): boolean =>
  SKILL_TOOLS.has(toolName) && Arr.some(skillNamesIn(toolInput), isStyleSkill);

const passesUnread = (toolName: string): boolean =>
  SKILL_TOOLS.has(toolName) || Str.startsWith(REPLY_TOOLS)(toolName);

export const styleRequirement = (toolName: string, read: boolean): Option.Option<string> =>
  Option.liftPredicate(STYLE_REASON, () => !passesUnread(toolName) && !read);
