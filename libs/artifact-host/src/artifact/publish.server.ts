import { Effect, Option, Struct, pipe } from "effect";

import type { PutDataInput, PutInput, RollbackInput } from "#/contract/index.ts";
import { commitFiles, restoreCommit } from "#/git/index.server.ts";
import type { FileChanges } from "#/git/index.server.ts";
import { rejected } from "#/host/index.server.ts";
import type { Artifact } from "#/store/index.server.ts";

import { authorOf, publish } from "./commit-artifact.server.ts";
import type { Publishing } from "./commit-artifact.server.ts";
import { findArtifact, findRevision } from "./find-artifact.server.ts";
import type { Saved } from "./find-artifact.server.ts";
import { existingArtifact, openArtifact } from "./open-artifact.server.ts";
import { dataFile, pageOf, requireSelfContained } from "./page-content.server.ts";

const cspModeFor = (
  { cspMode }: Pick<typeof PutInput.Type, "cspMode">,
  existing: Option.Option<Artifact>,
): Artifact["cspMode"] =>
  pipe(
    Option.fromNullishOr(cspMode),
    Option.orElse(() => existing.pipe(Option.map(Struct.get("cspMode")))),
    Option.getOrElse(() => "strict" as const),
  );

const titleFor = (
  { title }: Pick<typeof PutInput.Type, "title">,
  pageName: Option.Option<string>,
  existing: Option.Option<Artifact>,
): Readonly<{ title?: string }> =>
  pipe(
    Option.fromNullishOr(title),
    Option.orElse(() => pageName.pipe(Option.filter(() => Option.isNone(existing)))),
    Option.match({ onNone: () => ({}), onSome: (name) => ({ title: name }) }),
  );

const preparedArtifact = (
  input: typeof PutInput.Type,
  actorId: string,
): Publishing<Readonly<{ artifact: Artifact; files: FileChanges }>> =>
  Effect.gen(function* prepare() {
    const { html, title, files } = pageOf(input);
    const existing = yield* existingArtifact(input.slug);
    const cspMode = cspModeFor(input, existing);
    if (cspMode === "strict") {
      yield* requireSelfContained(html);
    }
    const labels = {
      ...pipe(input, Struct.pick(["slug", "description", "project", "allowedOrigins"])),
      ...titleFor(input, title, existing),
      cspMode,
    };
    const artifact = yield* openArtifact(labels, { actorId, forkFrom: Option.none() });
    return { artifact, files };
  });

export const putArtifact = (input: typeof PutInput.Type, actorId: string): Publishing<Saved> =>
  Effect.gen(function* put() {
    const data = yield* Option.match(Option.fromUndefinedOr(input.data), {
      onNone: () => Effect.succeed({}),
      onSome: dataFile,
    });
    const { artifact, files } = yield* preparedArtifact(input, actorId);
    return yield* publish(artifact, authorOf(input, actorId), (note) =>
      commitFiles(note, { ...files, ...data }),
    );
  });

export const putArtifactData = (
  input: typeof PutDataInput.Type,
  actorId: string,
): Publishing<Saved> =>
  Effect.gen(function* putData() {
    const files = yield* dataFile(input.data);
    const artifact = yield* findArtifact(input.slug);
    return yield* publish(artifact, authorOf(input, actorId), (note) => commitFiles(note, files));
  });

export const rollBack = (input: typeof RollbackInput.Type, actorId: string): Publishing<Saved> =>
  Effect.gen(function* restore() {
    const artifact = yield* findArtifact(input.slug);
    const { kind, hash, ...revision } = yield* findRevision(artifact, input.revision);
    if (kind === "blob") {
      return yield* rejected("A single-file version cannot be restored. Upload the file again.");
    }
    const summary = `Restore version ${revision.number}`;
    return yield* publish(artifact, authorOf({ ...input, summary }, actorId), (note) =>
      restoreCommit(note, hash),
    );
  });
