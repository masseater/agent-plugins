import { containingPattern } from "@r_masseater/tarnivel/like";
import { and, desc, eq, isNull, like } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import type { Effect } from "effect";
import { Array as Arr, Option, pipe } from "effect";

import type { DecisionRecord } from "#/contract/index.ts";
import { artifacts, decisions, query } from "#/store/index.server.ts";
import type { Database } from "#/store/index.server.ts";

type Recorded = typeof DecisionRecord.Type;

/** @hime5 artifact-host.review.decision.page-size */
const PAGE_SIZE = 100;

/** @hime5 artifact-host.review.decision.decision-filter */
type DecisionFilter = Readonly<{ slug?: string; text?: string; project?: string }>;

const matching = ({ slug, text, project }: DecisionFilter): readonly SQL[] => {
  const conditions = [
    Option.some(isNull(artifacts.deletedAt)),
    pipe(
      Option.fromNullishOr(slug),
      Option.map((name) => eq(artifacts.slug, name)),
    ),
    pipe(
      Option.fromNullishOr(project),
      Option.map((name) => eq(artifacts.project, name)),
    ),
    pipe(
      Option.fromNullishOr(text),
      Option.map((term) => like(decisions.searchKey, containingPattern(term))),
    ),
  ];
  return pipe(conditions, Arr.getSomes);
};

export const searchDecisions = (
  filter: DecisionFilter,
): Effect.Effect<readonly Recorded[], never, Database> =>
  query((db) =>
    db
      .select({
        decisionId: decisions.id,
        kind: decisions.kind,
        artifactSlug: artifacts.slug,
        revision: decisions.revision,
        revisionHash: decisions.revisionHash,
        questionKey: decisions.questionKey,
        prompt: decisions.prompt,
        chosenValue: decisions.chosenValue,
        rationale: decisions.rationale,
        injectionFlagged: decisions.injectionFlagged,
        decidedBy: decisions.decidedBy,
        decidedAt: decisions.decidedAt,
      })
      .from(decisions)
      .innerJoin(artifacts, eq(artifacts.id, decisions.artifactId))
      .where(and(...matching(filter)))
      .orderBy(desc(decisions.decidedAt), desc(decisions.id))
      .limit(PAGE_SIZE),
  );
