import { definePlugin } from "@r_masseater/y8";
import { maxLines, noShouting, noTimeSensitive, turned } from "@r_masseater/y8-rules";

import { noSkillNames } from "#/check-agent-documents/skill-names.ts";
import type { IndexSkill } from "#/check-agent-documents/skill-names.ts";
import type { RuleSet, Y8Settings } from "#/check-agent-documents/y8-types.ts";

import {
  agentsCommands,
  agentsEnglish,
  agentsNoDirectoryTree,
  agentsNoStructure,
  agentsOpening,
  agentsSections,
  agentsSkillOwned,
  agentsStackSentence,
  agentsTitle,
  agentsWorkspaceShape,
} from "./agents-rules.ts";
import { agentsCodePathExists } from "./code-path-rules.ts";

/** @hime5 agent-md-rules.agents-md-preset.plugin */
const PLUGIN = "agents-md";

/** @hime5 agent-md-rules.agents-md-preset.length-description */
const LENGTH_DESCRIPTION =
  "Agent instructions stay short: the code and the skills hold the details";

/** @hime5 agent-md-rules.agents-md-preset.every */
const EVERY: RuleSet = {
  plugin: PLUGIN,
  rules: {
    title: agentsTitle,
    english: agentsEnglish,
    opening: agentsOpening,
    "skill-owned": agentsSkillOwned,
    "no-structure": agentsNoStructure,
    "no-directory-tree": agentsNoDirectoryTree,
    "no-skill-names": noSkillNames,
    "no-shouting": noShouting(),
    "no-time-sensitive": noTimeSensitive(),
    "code-paths-exist": agentsCodePathExists,
  },
};

/** @hime5 agent-md-rules.agents-md-preset.root */
const ROOT: RuleSet = {
  plugin: PLUGIN,
  rules: {
    sections: agentsSections,
    commands: agentsCommands,
    "stack-sentence": agentsStackSentence,
    length: maxLines({ max: 100, description: LENGTH_DESCRIPTION }),
  },
};

/** @hime5 agent-md-rules.agents-md-preset.workspace */
const WORKSPACE: RuleSet = {
  plugin: PLUGIN,
  rules: {
    "workspace-shape": agentsWorkspaceShape,
    "workspace-length": maxLines({ max: 20, description: LENGTH_DESCRIPTION }),
  },
};

/** @hime5 agent-md-rules.agents-md-preset.agents-md-plugin */
export const agentsMdPlugin: ReturnType<typeof definePlugin> = definePlugin({
  rules: { ...EVERY.rules, ...ROOT.rules, ...WORKSPACE.rules },
});

export const agentsMd = (indexSkill: IndexSkill): Y8Settings => ({
  plugins: { [PLUGIN]: agentsMdPlugin },
  rules: { ...turned("off")(EVERY), ...turned("off")(ROOT), ...turned("off")(WORKSPACE) },
  overrides: [
    {
      files: ["**/AGENTS.md", "**/CLAUDE.md"],
      rules: {
        ...turned("error")(EVERY),
        [`${PLUGIN}/no-skill-names`]: ["error", indexSkill],
        ...turned("error")(WORKSPACE),
      },
    },
    {
      files: ["AGENTS.md", "CLAUDE.md"],
      rules: { ...turned("off")(WORKSPACE), ...turned("error")(ROOT) },
    },
  ],
});
