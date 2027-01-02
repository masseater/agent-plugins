import { definePlugin } from "@r_masseater/y8";
import { noShouting, noTimeSensitive, turned } from "@r_masseater/y8-rules";

import { scriptCommandsOutsideSkillMd, skillCodePathExists } from "./code-path-rules.ts";
import type { RuleSet, Y8Settings } from "./rule-set.ts";
import { noSkillNames } from "./skill-names.ts";
import type { IndexSkill } from "./skill-names.ts";
import {
  skillDescriptionPerson,
  skillNoSteps,
  skillNoWhenSection,
  skillTitle,
  skillUsecases,
} from "./skill-rules.ts";
import { skillListFirst, skillSectionNames } from "./skill-sections.ts";

/** @hime5 agent-md-rules.skill-md-preset.skill */
const SKILL: RuleSet = {
  plugin: "skill-md",
  rules: {
    title: skillTitle,
    usecases: skillUsecases,
    "section-names": skillSectionNames,
    "list-first": skillListFirst,
    "description-person": skillDescriptionPerson,
    "no-when-section": skillNoWhenSection,
    "no-steps": skillNoSteps,
    "no-time-sensitive": noTimeSensitive(),
    "no-skill-names": noSkillNames,
    "no-shouting": noShouting(),
    "code-paths-exist": skillCodePathExists,
    "script-commands-outside-skill-md": scriptCommandsOutsideSkillMd,
  },
};

/** @hime5 agent-md-rules.skill-md-preset.skill-md-plugin */
export const skillMdPlugin: ReturnType<typeof definePlugin> = definePlugin({ rules: SKILL.rules });

export const skillMd = (indexSkill: IndexSkill): Y8Settings => ({
  plugins: { [SKILL.plugin]: skillMdPlugin },
  rules: turned("off")(SKILL),
  overrides: [
    {
      files: ["**/skills/*/**/*.md"],
      rules: {
        [`${SKILL.plugin}/no-time-sensitive`]: "error",
        [`${SKILL.plugin}/no-skill-names`]: ["error", indexSkill],
      },
    },
    {
      files: ["**/skills/*/SKILL.md"],
      rules: {
        ...turned("error")(SKILL),
        [`${SKILL.plugin}/no-skill-names`]: ["error", indexSkill],
        [`${SKILL.plugin}/script-commands-outside-skill-md`]: "off",
      },
    },
    {
      files: ["**/skills/*/usecases/**/*.md", "**/skills/*/references/**/*.md"],
      rules: { [`${SKILL.plugin}/script-commands-outside-skill-md`]: "error" },
    },
  ],
});
