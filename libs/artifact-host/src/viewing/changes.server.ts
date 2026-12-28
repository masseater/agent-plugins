import { Effect, Record } from "effect";

import { actorIdOf, isOwner, issueToken, revokeToken } from "#/access/index.server.ts";
import type { Actor } from "#/access/index.server.ts";
import { rollBack, setPolicy } from "#/artifact/index.server.ts";
import type { Publishing } from "#/artifact/index.server.ts";
import { refused } from "#/host/index.server.ts";
import type { Host } from "#/host/index.server.ts";
import {
  addComment,
  answerAsk,
  decideReview,
  setResolved,
  writeState,
} from "#/review/index.server.ts";
import type { Database } from "#/store/index.server.ts";
import {
  AddComment,
  AnswerAsk,
  DecideReview,
  IssueKey,
  ResolveThread,
  RestoreVersion,
  RevokeKey,
  SetPageState,
  ShareArtifact,
} from "#/view/index.ts";

import { currentActor } from "./current-actor.server.ts";

type Change<Args, Done> = (args: Args, actor: Actor) => Publishing<Done>;

const changing = <Args, Done>(
  change: Change<Args, Done>,
): Effect.Effect<(args: Args) => Effect.Effect<Done>, never, Database | Host> =>
  Effect.context<Database | Host>().pipe(
    Effect.map(
      (context) =>
        (args: Args): Effect.Effect<Done> =>
          currentActor.pipe(
            Effect.flatMap((actor) => change(args, actor)),
            Effect.orDie,
            Effect.provideContext(context),
          ),
    ),
  );

const byOwner =
  <Args, Done>(change: Change<Args, Done>): Change<Args, Done> =>
  (args, actor) =>
    isOwner(actor).pipe(
      Effect.filterOrFail(
        (owns) => owns,
        () => refused("Only the owner can do this."),
      ),
      Effect.andThen(change(args, actor)),
    );

/**
 * @hime5 artifact-host.viewing.changes.add-comment-live
 * @stability experimental
 */
export const AddCommentLive = AddComment.toLayer(changing(addComment));

/**
 * @hime5 artifact-host.viewing.changes.resolve-thread-live
 * @stability experimental
 */
export const ResolveThreadLive = ResolveThread.toLayer(changing(setResolved));

/**
 * @hime5 artifact-host.viewing.changes.answer-ask-live
 * @stability experimental
 */
export const AnswerAskLive = AnswerAsk.toLayer(changing(answerAsk));

/**
 * @hime5 artifact-host.viewing.changes.decide-review-live
 * @stability experimental
 */
export const DecideReviewLive = DecideReview.toLayer(changing(decideReview));

/**
 * @hime5 artifact-host.viewing.changes.set-page-state-live
 * @stability experimental
 */
export const SetPageStateLive = SetPageState.toLayer(
  changing(
    (
      { slug, values }: Readonly<{ slug: string; values: Readonly<Record<string, unknown>> }>,
      actor,
    ) =>
      Effect.forEach(
        Record.toEntries(values),
        ([key, value]) => writeState({ slug, key, value }, actor),
        { concurrency: 1, discard: true },
      ),
  ),
);

/**
 * @hime5 artifact-host.viewing.changes.share-artifact-live
 * @stability experimental
 */
export const ShareArtifactLive = ShareArtifact.toLayer(changing(byOwner(setPolicy)));

/**
 * @hime5 artifact-host.viewing.changes.restore-version-live
 * @stability experimental
 */
export const RestoreVersionLive = RestoreVersion.toLayer(
  changing(
    byOwner((input: Readonly<{ slug: string; revision: number }>, actor) =>
      rollBack(input, actorIdOf(actor)),
    ),
  ),
);

/**
 * @hime5 artifact-host.viewing.changes.issue-key-live
 * @stability experimental
 */
export const IssueKeyLive = IssueKey.toLayer(
  changing(
    byOwner((input: Parameters<typeof issueToken>[0]) =>
      issueToken(input).pipe(Effect.map(({ token }) => token)),
    ),
  ),
);

/**
 * @hime5 artifact-host.viewing.changes.revoke-key-live
 * @stability experimental
 */
export const RevokeKeyLive = RevokeKey.toLayer(
  changing(byOwner(({ id }: Readonly<{ id: string }>) => revokeToken(id))),
);
