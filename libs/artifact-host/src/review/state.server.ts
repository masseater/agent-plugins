import { eq } from "drizzle-orm";
import { Effect, Record, Schema } from "effect";

import { ROLE, actorIdOf, enterAsMember } from "#/access/index.server.ts";
import type { Actor } from "#/access/index.server.ts";
import type { SetStateInput } from "#/contract/index.ts";
import { refused, rejected } from "#/host/index.server.ts";
import type { Host, HostError } from "#/host/index.server.ts";
import { artifactStates, nowIso, query } from "#/store/index.server.ts";
import type { Artifact, Database } from "#/store/index.server.ts";

/** @hime5 artifact-host.review.state.state-limit */
const STATE_LIMIT = 65_536;

/** @hime5 artifact-host.review.state.json-text */
const JsonText = Schema.fromJsonString(Schema.Unknown);

/** @hime5 artifact-host.review.state-server.page-state */
export type PageState = Readonly<Record<string, unknown>>;

export const readState = ({
  id,
}: Pick<Artifact, "id">): Effect.Effect<PageState, never, Database> =>
  query((db) => db.select().from(artifactStates).where(eq(artifactStates.artifactId, id))).pipe(
    Effect.flatMap((rows) =>
      Effect.forEach(
        rows,
        ({ key, value }) =>
          Schema.decodeEffect(JsonText)(value).pipe(
            Effect.map((decoded) => [key, decoded] as const),
          ),
        { concurrency: 1 },
      ),
    ),
    Effect.map(Record.fromEntries),
    Effect.orDie,
  );

const jsonOf = (value: unknown): Effect.Effect<string, HostError> =>
  Schema.encodeUnknownEffect(JsonText)(value).pipe(
    Effect.mapError(() => rejected("The state is not JSON.")),
  );

const requireRoom = (state: PageState): Effect.Effect<void, HostError> =>
  jsonOf(state).pipe(
    Effect.filterOrFail(
      (text) => new TextEncoder().encode(text).length <= STATE_LIMIT,
      () => rejected("The state of one artifact can hold 64 KiB of JSON."),
    ),
    Effect.asVoid,
  );

const enterAsWriter = (slug: string, actor: Actor): ReturnType<typeof enterAsMember> =>
  enterAsMember(slug, actor).pipe(
    Effect.filterOrFail(
      ({ artifact, role }) => artifact.stateWritePolicy === "viewers" || role === ROLE.owner,
      () => refused("Only the owner can change the state of this artifact."),
    ),
  );

export const writeState = (
  { slug, key, value }: typeof SetStateInput.Type,
  actor: Actor,
): Effect.Effect<void, HostError, Database | Host> =>
  Effect.gen(function* write() {
    const { artifact } = yield* enterAsWriter(slug, actor);
    const text = yield* jsonOf(value);
    const state = yield* readState(artifact);
    yield* requireRoom({ ...state, [key]: value });
    const updatedAt = yield* nowIso;
    const change = { value: text, updatedBy: actorIdOf(actor), updatedAt };
    yield* query((db) =>
      db
        .insert(artifactStates)
        .values({ artifactId: artifact.id, key, ...change })
        .onConflictDoUpdate({
          target: [artifactStates.artifactId, artifactStates.key],
          set: change,
        }),
    );
  });
