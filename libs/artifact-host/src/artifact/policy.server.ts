import { eq } from "drizzle-orm";
import { Array as Arr, Effect, Option, String as Str, Struct, pipe } from "effect";

import type { SetPolicyInput } from "#/contract/index.ts";
import { missing } from "#/host/index.server.ts";
import type { HostError } from "#/host/index.server.ts";
import { artifacts, nowIso, query } from "#/store/index.server.ts";
import type { Artifact, Database } from "#/store/index.server.ts";

import { findRevision } from "./find-artifact.server.ts";

type Policy = typeof SetPolicyInput.Type;

const anyArtifact = (slug: string): Effect.Effect<Artifact, HostError, Database> =>
  query((db) => db.select().from(artifacts).where(eq(artifacts.slug, slug))).pipe(
    Effect.flatMap((rows) => Effect.fromOption(Arr.head(rows))),
    Effect.mapError(missing),
  );

const emailsIn = ({ allowedEmails }: Policy): Partial<Artifact> =>
  Option.match(Option.fromNullishOr(allowedEmails), {
    onNone: () => ({}),
    onSome: (emails) => ({
      allowedEmails: pipe(emails, Arr.map(Str.trim), Arr.map(Str.toLowerCase), Arr.dedupe),
    }),
  });

const deletionIn = ({ deleted }: Policy, now: string): Partial<Artifact> =>
  Option.match(Option.fromNullishOr(deleted), {
    onNone: () => ({}),
    onSome: (gone) => ({
      deletedAt: pipe(
        Option.some(now),
        Option.filter(() => gone),
        Option.getOrNull,
      ),
    }),
  });

export const setPolicy = Effect.fn(function* setPolicy(
  input: Policy,
): Effect.fn.Return<Artifact, HostError, Database> {
  const artifact = yield* anyArtifact(input.slug);
  const { pinnedRevision } = input;
  if (typeof pinnedRevision === "number") {
    yield* findRevision(artifact, pinnedRevision);
  }
  const now = yield* nowIso;
  const changes = {
    ...pipe(input, Struct.pick(["visibility", "stateWritePolicy", "pinnedRevision"])),
    ...emailsIn(input),
    ...deletionIn(input, now),
    updatedAt: now,
  };
  yield* query((db) => db.update(artifacts).set(changes).where(eq(artifacts.id, artifact.id)));
  return yield* anyArtifact(input.slug);
});
