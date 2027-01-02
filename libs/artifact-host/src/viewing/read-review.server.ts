import { and, asc, countDistinct, eq, inArray } from "drizzle-orm";
import { Array as Arr, Effect, Option, Record, Schema, pipe } from "effect";

import { isViewer } from "#/access/index.server.ts";
import type { Entrance } from "#/access/index.server.ts";
import { DECISION_KIND, ReviewDecision } from "#/contract/index.ts";
import {
  FEEDBACK_STATUS,
  artifacts,
  decisions,
  feedbackItems,
  query,
} from "#/store/index.server.ts";
import type { Artifact, Database, Decision } from "#/store/index.server.ts";

/** @hime5 artifact-host.viewing.read-review.standing */
export type Standing = Readonly<{
  answers: readonly Decision[];
  review: Option.Option<Decision>;
}>;

export const seenReview = (entrance: Entrance, { review }: Standing): Standing["review"] =>
  pipe(
    review,
    Option.filter(() => !isViewer(entrance)),
  );

export const readStanding = (
  { id }: Pick<Artifact, "id">,
  revision: number,
): Effect.Effect<Standing, never, Database> =>
  query((db) =>
    db
      .select()
      .from(decisions)
      .where(eq(decisions.artifactId, id))
      .orderBy(asc(decisions.decidedAt)),
  ).pipe(
    Effect.map((rows) => ({
      answers: pipe(
        rows,
        Arr.filter(({ kind }) => kind === DECISION_KIND.ask),
        Arr.map((row) => [row.questionKey, row] as const),
        Record.fromEntries,
        Record.values,
      ),
      review: pipe(
        rows,
        Arr.findLast((row) => row.kind === DECISION_KIND.review && row.revision === revision),
      ),
    })),
  );

/** @hime5 artifact-host.viewing.read-review.shelf-standing */
export type ShelfStanding = Readonly<{
  reviews: Readonly<Record<string, string>>;
  openThreads: Readonly<Record<string, number>>;
}>;

const latestReviews = (
  ids: readonly string[],
): Effect.Effect<Readonly<Record<string, string>>, never, Database> =>
  query((db) =>
    db
      .select({ id: decisions.artifactId, chosen: decisions.chosenValue })
      .from(decisions)
      .innerJoin(
        artifacts,
        and(eq(artifacts.id, decisions.artifactId), eq(artifacts.headRevision, decisions.revision)),
      )
      .where(and(inArray(decisions.artifactId, [...ids]), eq(decisions.kind, DECISION_KIND.review)))
      .orderBy(asc(decisions.decidedAt)),
  ).pipe(
    Effect.map((rows) =>
      pipe(
        rows,
        Arr.map(({ id, chosen }) => [id, chosen] as const),
        Record.fromEntries,
      ),
    ),
  );

const openThreadCounts = (
  ids: readonly string[],
): Effect.Effect<Readonly<Record<string, number>>, never, Database> =>
  query((db) =>
    db
      .select({ id: feedbackItems.artifactId, threads: countDistinct(feedbackItems.threadId) })
      .from(feedbackItems)
      .where(
        and(
          inArray(feedbackItems.artifactId, [...ids]),
          eq(feedbackItems.status, FEEDBACK_STATUS.open),
        ),
      )
      .groupBy(feedbackItems.artifactId),
  ).pipe(
    Effect.map((rows) =>
      pipe(
        rows,
        Arr.map(({ id, threads }) => [id, threads] as const),
        Record.fromEntries,
      ),
    ),
  );

export const readShelfStanding = (
  ids: readonly string[],
): Effect.Effect<ShelfStanding, never, Database> =>
  Effect.all(
    { reviews: latestReviews(ids), openThreads: openThreadCounts(ids) },
    { concurrency: "unbounded" },
  );

type DecisionName = typeof ReviewDecision.Type;

export const decisionNameOf: (chosen: unknown) => Option.Option<DecisionName> =
  Schema.decodeUnknownOption(ReviewDecision);
