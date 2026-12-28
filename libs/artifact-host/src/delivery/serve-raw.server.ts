import { Array as Arr, Effect, Option, String as Str, pipe } from "effect";

import { enter, revisionFor } from "#/access/index.server.ts";
import type { Actor } from "#/access/index.server.ts";
import {
  DATA_FILE,
  HTML_TYPE,
  fileOf,
  findArtifact,
  findRevision,
} from "#/artifact/index.server.ts";
import type { ArtifactFile } from "#/artifact/index.server.ts";
import { expired, missing, settings } from "#/host/index.server.ts";
import type { Host, HostError } from "#/host/index.server.ts";
import type { Artifact, ArtifactRevision, Database } from "#/store/index.server.ts";

import { contentPolicy } from "./content-policy.ts";
import { fileAnswer } from "./file-answer.ts";
import { injectedPage } from "./injected-page.ts";
import { viewPass } from "./raw-place.server.ts";
import type { RawPlace } from "./raw-place.server.ts";

/** @hime5 artifact-host.delivery.serve-raw.shown */
type Shown = Readonly<{ artifact: Artifact; revision: ArtifactRevision; open: boolean }>;

/** @hime5 artifact-host.delivery.serve-raw.found-file */
type FoundFile = Readonly<{ file: ArtifactFile; path: string }>;

const shownByPass = (
  { slug, revision }: RawPlace,
  pass: string,
): Effect.Effect<Shown, HostError, Database | Host> =>
  Effect.gen(function* readPass() {
    const given = yield* viewPass.unseal(pass);
    if (given.slug !== slug || !pipe(revision, Option.contains(given.revision))) {
      return yield* missing();
    }
    const artifact = yield* findArtifact(slug);
    const shown = yield* findRevision(artifact, given.revision);
    return { artifact, revision: shown, open: true };
  });

const shownTo = (
  { slug, revision }: RawPlace,
  actor: Actor,
): Effect.Effect<Shown, HostError, Database | Host> =>
  Effect.gen(function* checkActor() {
    const entrance = yield* enter(slug, actor);
    const shown = yield* revisionFor(entrance, revision);
    const { artifact } = entrance;
    return { artifact, revision: shown, open: artifact.visibility === "unlisted" };
  });

const candidates = (path: string, entryPath: string): readonly string[] => {
  if (path === "") {
    return [entryPath];
  }
  if (pipe(path, Str.endsWith("/"))) {
    return [`${path}index.html`];
  }
  return [path, `${path}.html`, `${path}/index.html`];
};

const firstFile = (
  revision: ArtifactRevision,
  paths: readonly string[],
): Effect.Effect<FoundFile, HostError, Host> =>
  Arr.match(paths, {
    onEmpty: () => Effect.fail(missing()),
    onNonEmpty: ([path, ...rest]) =>
      fileOf(revision, path).pipe(
        Effect.flatMap(
          Option.match({
            onNone: () => firstFile(revision, rest),
            onSome: (file) => Effect.succeed({ file, path }),
          }),
        ),
      ),
  });

const textOf = ({ bytes }: ArtifactFile): string => new TextDecoder().decode(bytes);

const pageBytes = (
  revision: ArtifactRevision,
  file: ArtifactFile,
  bridgeUrl: string,
): Effect.Effect<ArrayBuffer, never, Host> =>
  Effect.gen(function* buildPage() {
    const data = yield* fileOf(revision, DATA_FILE);
    const html = injectedPage(textOf(file), bridgeUrl, pipe(data, Option.map(textOf)));
    return new TextEncoder().encode(html).buffer;
  });

const isPage = ({ contentType }: ArtifactFile): boolean =>
  pipe(contentType, Str.startsWith("text/html"));

const served = (
  request: Request,
  { artifact, revision, open, base }: Shown & Pick<RawPlace, "base">,
  { file }: FoundFile,
): Effect.Effect<Response, never, Host> =>
  Effect.gen(function* answer() {
    const { appUrl } = yield* settings;
    const bridgeUrl = `${appUrl}/bridge.js`;
    const policy = contentPolicy(artifact, { base, appUrl, bridgeUrl });
    const { contentType, bytes } = file;
    if (!isPage(file)) {
      return fileAnswer(request, { bytes, contentType, policy, open });
    }
    const page = yield* pageBytes(revision, file, bridgeUrl);
    return fileAnswer(request, { bytes: page, contentType, policy, open });
  });

const movedTo = (base: string, path: string): Response =>
  new Response("", { status: 302, headers: { location: `${base}${encodeURI(path)}` } });

const isDirectoryPage = ({ path }: RawPlace, found: FoundFile): boolean =>
  found.path !== path && pipe(found.path, Str.includes("/")) && !pipe(path, Str.endsWith("/"));

/** @hime5 artifact-host.delivery.serve-raw.expired-page */
const EXPIRED_PAGE =
  '<!doctype html><meta name="color-scheme" content="light dark"><title>Expired</title><p>This view has expired. Reload the page.</p>';

/** @hime5 artifact-host.delivery.serve-raw.expired-answer */
const EXPIRED_ANSWER = {
  status: 404,
  headers: { "content-type": HTML_TYPE, "content-security-policy": "sandbox" },
};

export const serveRaw = (
  request: Request,
  place: RawPlace,
  actor: Actor,
): Effect.Effect<Response, HostError, Database | Host> =>
  Effect.gen(function* serve() {
    const shown = yield* Option.match(place.pass, {
      onNone: () => shownTo(place, actor),
      onSome: (pass) => shownByPass(place, pass),
    });
    const { revision } = shown;
    const found = yield* firstFile(revision, candidates(place.path, revision.entryPath));
    if (isDirectoryPage(place, found)) {
      return movedTo(place.base, found.path);
    }
    return yield* served(request, { ...shown, base: place.base }, found);
  }).pipe(
    Effect.catchIf(
      (error) => error === expired,
      () => Effect.succeed(new Response(EXPIRED_PAGE, EXPIRED_ANSWER)),
    ),
    Effect.mapError(missing),
  );
