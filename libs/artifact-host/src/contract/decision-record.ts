import { Schema } from "effect";

import { ArtifactSlug } from "./artifact.ts";

/**
 * @hime5 artifact-host.contract.decision-record.decision-kind-by-name
 * @stability experimental
 */
export const DECISION_KIND = { ask: "ask", review: "review" } as const;

/**
 * @hime5 artifact-host.contract.feedback.decision-record
 * @stability experimental
 */
export const DecisionRecord = Schema.Struct({
  decisionId: Schema.NonEmptyString,
  kind: Schema.Literals([DECISION_KIND.ask, DECISION_KIND.review]),
  artifactSlug: ArtifactSlug,
  revision: Schema.Finite,
  revisionHash: Schema.NonEmptyString,
  questionKey: Schema.NonEmptyString,
  prompt: Schema.String,
  chosenValue: Schema.NonEmptyString,
  rationale: Schema.String,
  injectionFlagged: Schema.Boolean,
  decidedBy: Schema.NonEmptyString,
  decidedAt: Schema.NonEmptyString,
});
