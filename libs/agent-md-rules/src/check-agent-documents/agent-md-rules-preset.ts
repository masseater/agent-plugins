import { definePlugin } from "@r_masseater/y8";
import { agnix, turned } from "@r_masseater/y8-rules";
import { Struct } from "effect";

import type { RuleSet, Y8Settings } from "#/check-agent-documents/y8-types.ts";

import { agentsMd } from "./agents-md-preset.ts";
import type { AgentsMdOptions } from "./agents-md-preset.ts";
import { DIALECT_RULES } from "./dialect-rules.ts";
import { skillMd } from "./skill-md-preset.ts";
import type { SkillMdOptions } from "./skill-md-preset.ts";

/** @hime5 agent-md-rules.agent-md-rules-preset.dialect */
const DIALECT: RuleSet = { plugin: "agent-md", rules: DIALECT_RULES };

/** @hime5 agent-md-rules.agent-md-rules-preset.links */
const LINKS: RuleSet = {
  plugin: DIALECT.plugin,
  rules: Struct.pick(DIALECT_RULES, [
    "reference-form",
    "reference-target",
    "absolute-path",
    "unpinned-url",
    "unarchived-url",
  ]),
};

/** @hime5 agent-md-rules.agent-md-rules-preset.documents */
const DOCUMENTS: RuleSet = {
  plugin: DIALECT.plugin,
  rules: Struct.pick(DIALECT_RULES, [
    "document-frontmatter",
    "heading-form",
    "empty-prerequisites",
    "unreachable-document",
  ]),
};

/** @hime5 agent-md-rules.agent-md-rules-preset.skill */
const SKILL: RuleSet = {
  plugin: DIALECT.plugin,
  rules: Struct.omit(DIALECT_RULES, ["document-frontmatter", "unreachable-document"]),
};

/** @hime5 agent-md-rules.agent-md-rules-preset.dialect-plugin */
export const dialectPlugin: ReturnType<typeof definePlugin> = definePlugin({
  rules: DIALECT.rules,
});

const dialect = (): Y8Settings => ({
  plugins: { [DIALECT.plugin]: dialectPlugin },
  rules: turned("off")(DIALECT),
  overrides: [
    { files: ["**/skills/*/**/*.md"], rules: turned("error")(LINKS) },
    {
      files: ["**/skills/*/usecases/**/*.md", "**/skills/*/references/**/*.md"],
      rules: turned("error")(DOCUMENTS),
    },
    { files: ["**/skills/*/SKILL.md"], rules: turned("error")(SKILL) },
  ],
});

const agentConfig = (): Y8Settings => ({
  extends: [agnix()],
  rules: { "agnix/REF-002": "off", "agnix/AS-013": "off" },
});

/** @hime5 agent-md-rules.agent-md-rules-preset.agent-md-rules-options */
export interface AgentMdRulesOptions {
  readonly agents?: AgentsMdOptions;
  readonly skills?: SkillMdOptions;
}

export const agentMdRules = (options: AgentMdRulesOptions = {}): Y8Settings => ({
  extends: [dialect(), agentsMd(options.agents), skillMd(options.skills), agentConfig()],
});
