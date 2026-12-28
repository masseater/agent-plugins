import type { Report } from "#/check-agent-documents/y8-types.ts";

/**
 * @hime5 agent-md-rules.finding.first-line
 * @internal
 */
export const FIRST_LINE = 1;

/**
 * @hime5 agent-md-rules.finding.rule-id
 * @internal
 */
export type RuleId =
  | "frontmatter"
  | "document-frontmatter"
  | "name-matches-directory"
  | "reference-form"
  | "reference-target"
  | "heading-form"
  | "empty-prerequisites"
  | "unreachable-document"
  | "absolute-path"
  | "unpinned-url"
  | "archived-url"
  | "unarchived-url";

/**
 * @hime5 agent-md-rules.finding.finding
 * @internal
 */
export interface Finding extends Report {
  readonly rule: RuleId;
}
