import { Array as Arr, Effect, Option, String as Str, Struct, pipe } from "effect";

import { enter, revisionFor } from "#/access/index.server.ts";
import type { Actor } from "#/access/index.server.ts";
import {
  fileOf,
  filesAt,
  listRevisions,
  publishedAt,
  searchArtifacts,
} from "#/artifact/index.server.ts";
import type { Publishing } from "#/artifact/index.server.ts";
import type {
  CommentThread,
  GetInput,
  ReadFeedbackInput,
  ReadFileInput,
  SearchInput,
} from "#/contract/index.ts";
import { rejected, settings } from "#/host/index.server.ts";
import type { Host } from "#/host/index.server.ts";
import { unwatch, watch } from "#/inbox/index.server.ts";
import { externalReferences } from "#/lint/index.ts";
import { listThreads, readState, searchDecisions } from "#/review/index.server.ts";
import type { Artifact, ArtifactRevision } from "#/store/index.server.ts";

/** @hime5 artifact-host.mcp.describe-artifact.shown-revisions */
const SHOWN_REVISIONS = 20;

/** @hime5 artifact-host.mcp.describe-artifact.page-length */
const PAGE_LENGTH = 100_000;

/** @hime5 artifact-host.mcp.describe-artifact.start */
const START = 0;

const fileList = (
  revision: ArtifactRevision,
): Effect.Effect<readonly Readonly<{ path: string }>[], never, Host> => {
  if (revision.kind === "blob") {
    return Effect.succeed([{ path: revision.entryPath }]);
  }
  return filesAt(revision).pipe(Effect.map(Arr.map(({ path }) => ({ path }))));
};

const blockedReferences = (
  { cspMode }: Artifact,
  revision: ArtifactRevision,
): Effect.Effect<readonly string[], never, Host> => {
  if (cspMode !== "strict" || !pipe(revision.contentType, Str.startsWith("text/html"))) {
    return Effect.succeed([]);
  }
  return fileOf(revision, revision.entryPath).pipe(
    Effect.map(
      Option.match({
        onNone: () => [],
        onSome: ({ bytes }) =>
          pipe(
            externalReferences(new TextDecoder().decode(bytes)),
            Arr.map(({ line, found }) => `line ${line}: ${found}`),
          ),
      }),
    ),
  );
};

const history = (artifact: Artifact): Publishing<readonly Partial<ArtifactRevision>[]> =>
  listRevisions(artifact).pipe(
    Effect.map(Arr.take(SHOWN_REVISIONS)),
    Effect.map((revisions) =>
      pipe(revisions, Arr.map(Struct.pick(["number", "summary", "actorId", "createdAt"]))),
    ),
  );

const subscribe = (artifact: Artifact, input: typeof GetInput.Type): Publishing<void> => {
  const { consumerId } = input;
  if (typeof input.watch !== "boolean") {
    return Effect.void;
  }
  if (typeof consumerId !== "string") {
    return Effect.fail(rejected("Give consumerId to watch or stop watching."));
  }
  if (input.watch) {
    return watch(artifact.id, input);
  }
  return unwatch(artifact.id, consumerId);
};

const countOpenThreads = (artifact: Artifact): Publishing<number> =>
  listThreads(artifact).pipe(
    Effect.map(Arr.filter(({ resolved }) => !resolved)),
    Effect.map(Arr.length),
  );

export const describeArtifact = (
  input: typeof GetInput.Type,
  actor: Actor,
): Publishing<Readonly<Record<string, unknown>>> =>
  Effect.gen(function* describe() {
    const entrance = yield* enter(input.slug, actor);
    const { artifact } = entrance;
    const revision = yield* revisionFor(entrance, Option.fromNullishOr(input.revision));
    yield* subscribe(artifact, input);
    const published = yield* publishedAt(artifact, revision);
    const details = yield* Effect.all(
      {
        files: fileList(revision),
        blockedReferences: blockedReferences(artifact, revision),
        revisions: history(artifact),
        state: readState(artifact),
        openThreads: countOpenThreads(artifact),
      },
      { concurrency: "unbounded" },
    );
    const labels = pipe(
      artifact,
      Struct.pick([
        "description",
        "project",
        "visibility",
        "cspMode",
        "allowedOrigins",
        "headRevision",
        "pinnedRevision",
        "updatedAt",
      ]),
    );
    return { ...published, ...labels, ...details };
  });

export const readFile = (
  { slug, revision, path, offset = START }: typeof ReadFileInput.Type,
  actor: Actor,
): Publishing<Readonly<Record<string, unknown>>> =>
  Effect.gen(function* read() {
    const entrance = yield* enter(slug, actor);
    const shown = yield* revisionFor(entrance, Option.fromNullishOr(revision));
    const asked = path ?? shown.entryPath;
    const found = yield* fileOf(shown, asked);
    const { bytes, contentType } = yield* Effect.fromOption(found).pipe(
      Effect.mapError(() => rejected(`Version ${shown.number} has no file at "${asked}".`)),
    );
    const text = new TextDecoder().decode(bytes);
    const end = offset + PAGE_LENGTH;
    return {
      path: asked,
      revision: shown.number,
      contentType,
      content: pipe(text, Str.slice(offset, end)),
      ...Option.match(
        Option.liftPredicate(end, (next) => next < text.length),
        {
          onNone: () => ({}),
          onSome: (nextOffset) => ({ nextOffset }),
        },
      ),
    };
  });

/** @hime5 artifact-host.mcp.describe-artifact.withheld */
const WITHHELD =
  "(withheld: this text looks like a prompt injection; a person can read it on the page)";

/** @hime5 artifact-host.mcp.describe-artifact.flagged */
type Flagged = Readonly<{ injectionFlagged: boolean }>;

const readable =
  (field: string) =>
  <Item extends Flagged>(item: Item): Item => {
    if (item.injectionFlagged) {
      return { ...item, [field]: WITHHELD };
    }
    return item;
  };

/** @hime5 artifact-host.mcp.describe-artifact.readable-decision */
const readableDecision = readable("rationale");

type Thread = typeof CommentThread.Type;

const readableThread = ({ comments, ...thread }: Thread): Thread => ({
  ...thread,
  comments: pipe(comments, Arr.map(readable("body"))),
});

export const readFeedback = (
  { slug, includeResolved = false }: typeof ReadFeedbackInput.Type,
  actor: Actor,
): Publishing<Readonly<Record<string, unknown>>> =>
  Effect.gen(function* read() {
    const { artifact } = yield* enter(slug, actor);
    const threads = yield* listThreads(artifact);
    const decisions = yield* searchDecisions({ slug });
    return {
      threads: pipe(
        threads,
        Arr.filter(({ resolved }) => includeResolved || !resolved),
        Arr.map(readableThread),
      ),
      decisions: pipe(decisions, Arr.map(readableDecision)),
    };
  });

const summaryOf =
  (appUrl: string) =>
  (artifact: Artifact): Readonly<Record<string, unknown>> => ({
    url: `${appUrl}/a/${artifact.slug}`,
    ...pipe(
      artifact,
      Struct.pick([
        "slug",
        "title",
        "description",
        "project",
        "visibility",
        "headRevision",
        "updatedAt",
      ]),
    ),
  });

export const search = (
  input: typeof SearchInput.Type,
): Publishing<Readonly<Record<string, unknown>>> =>
  Effect.gen(function* searchBoth() {
    const { appUrl } = yield* settings;
    const artifacts = yield* searchArtifacts(input);
    const decisions = yield* searchDecisions(input);
    return {
      artifacts: pipe(artifacts, Arr.map(summaryOf(appUrl))),
      decisions: pipe(decisions, Arr.map(readableDecision)),
    };
  });
