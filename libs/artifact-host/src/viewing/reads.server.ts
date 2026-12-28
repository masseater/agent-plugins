import { Array as Arr, Effect, Option, Record, Struct, pipe } from "effect";

import { isOwner, listTokens } from "#/access/index.server.ts";
import { searchArtifacts } from "#/artifact/index.server.ts";
import type { Host } from "#/host/index.server.ts";
import type { Artifact, Database } from "#/store/index.server.ts";
import { ListArtifacts, ListKeys, ViewArtifact } from "#/view/index.ts";
import type { ArtifactShown, ListedKey, ShelfItem } from "#/view/index.ts";

import { artifactView } from "./artifact-view.server.ts";
import { currentActor } from "./current-actor.server.ts";
import { decisionNameOf, readShelfStanding } from "./read-review.server.ts";
import type { ShelfStanding } from "./read-review.server.ts";

/** @hime5 artifact-host.viewing.reads.none-open */
const NONE_OPEN = 0;

const forOwner = <Found>(
  read: Effect.Effect<Found, never, Database | Host>,
): Effect.Effect<Found | null, never, Database | Host> =>
  currentActor.pipe(
    Effect.flatMap(isOwner),
    Effect.flatMap((owns) => Effect.when(read, Effect.succeed(owns))),
    Effect.map(Option.getOrNull),
  );

const shelfItemOf =
  ({ reviews, openThreads }: ShelfStanding) =>
  ({ id, headRevision, ...artifact }: Artifact): typeof ShelfItem.Type => ({
    ...pipe(artifact, Struct.pick(["project", "slug", "title", "updatedAt", "visibility"])),
    revision: headRevision,
    review: pipe(reviews, Record.get(id), Option.flatMap(decisionNameOf), Option.getOrNull),
    openThreads: pipe(
      openThreads,
      Record.get(id),
      Option.getOrElse(() => NONE_OPEN),
    ),
  });

const shelf = (text: string): Effect.Effect<readonly (typeof ShelfItem.Type)[], never, Database> =>
  Effect.gen(function* readShelf() {
    const found = yield* searchArtifacts({ text });
    const ids = pipe(found, Arr.map(Struct.get("id")));
    const standing = yield* readShelfStanding(ids);
    return pipe(found, Arr.map(shelfItemOf(standing)));
  });

/**
 * @hime5 artifact-host.viewing.reads.view-artifact-live
 * @stability experimental
 */
export const ViewArtifactLive = ViewArtifact.toLayer(
  Effect.context<Database | Host>().pipe(
    Effect.map(
      (context) =>
        ({
          slug,
          version,
        }: Readonly<{
          slug: string;
          version: number | null;
        }>): Effect.Effect<ArtifactShown | null> =>
          currentActor.pipe(
            Effect.flatMap((actor) => artifactView(slug, version, actor)),
            Effect.option,
            Effect.map(Option.getOrNull),
            Effect.provideContext(context),
          ),
    ),
  ),
);

/**
 * @hime5 artifact-host.viewing.reads.list-artifacts-live
 * @stability experimental
 */
export const ListArtifactsLive = ListArtifacts.toLayer(
  Effect.context<Database | Host>().pipe(
    Effect.map(
      (context) =>
        ({
          text,
        }: Readonly<{ text: string }>): Effect.Effect<readonly (typeof ShelfItem.Type)[] | null> =>
          forOwner(shelf(text)).pipe(Effect.provideContext(context)),
    ),
  ),
);

/**
 * @hime5 artifact-host.viewing.reads.list-keys-live
 * @stability experimental
 */
export const ListKeysLive = ListKeys.toLayer(
  Effect.context<Database | Host>().pipe(
    Effect.map(
      (context) => (): Effect.Effect<readonly (typeof ListedKey.Type)[] | null> =>
        forOwner(listTokens).pipe(Effect.provideContext(context)),
    ),
  ),
);
