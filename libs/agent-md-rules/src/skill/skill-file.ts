import type { SkillReference } from "./reference.ts";
import type { snapshotsIn } from "./snapshot-list.ts";

/**
 * @hime5 agent-md-rules.skill-file.skill-index
 * @internal
 */
export interface SkillIndex {
  readonly hasSkill: (reference: SkillReference) => boolean;
  readonly snapshots: ReturnType<typeof snapshotsIn>;
}
