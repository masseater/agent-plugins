import type { SkillReference } from "./reference.ts";

/**
 * @hime5 agent-md-rules.skill-file.skill-index
 * @internal
 */
export interface SkillIndex {
  readonly hasSkill: (reference: SkillReference) => boolean;
}
