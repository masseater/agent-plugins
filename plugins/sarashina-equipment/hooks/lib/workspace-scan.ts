import { findWorkspaceProjectsNoCheck } from "@pnpm/workspace.projects-reader";
import type { Project } from "@pnpm/workspace.projects-reader";
import { readWorkspaceManifest } from "@pnpm/workspace.workspace-manifest-reader";
import {
  NODE_MODULES_DIRECTORY,
  PACKAGE_JSON_FILE,
  PNPM_WORKSPACE_FILE,
} from "@r_masseater/glossary";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";
import type { PlatformError } from "effect";
import { Digest } from "effect/crypto";

import { inputError } from "./schema.ts";
import { codePointsOf } from "./text-units.ts";

/** @hime5 sarashina-equipment.hooks.lib.workspace-scan.readme-cap */
const README_CAP = 600;
/** @hime5 sarashina-equipment.hooks.lib.workspace-scan.read-concurrency */
const READ_CONCURRENCY = 8;
/** @hime5 sarashina-equipment.hooks.lib.workspace-scan.start-offset */
const START_OFFSET = 0;
/** @hime5 sarashina-equipment.hooks.lib.workspace-scan.workspace-protocol */
const WORKSPACE_PROTOCOL = "workspace:";

/** @hime5 sarashina-equipment.hooks.lib.workspace-scan.package-meta-schema */
const PackageMetaSchema = Schema.Struct({
  name: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
});
const decodePackageMeta = Schema.decodeUnknownOption(Schema.fromJsonString(PackageMetaSchema));

/** @hime5 sarashina-equipment.hooks.lib.workspace-scan.package-deps-schema */
const PackageDepsSchema = Schema.Struct({
  dependencies: Schema.optional(Schema.Record(Schema.String, Schema.String)),
  devDependencies: Schema.optional(Schema.Record(Schema.String, Schema.String)),
});
const decodePackageDeps = Schema.decodeUnknownOption(Schema.fromJsonString(PackageDepsSchema));

/**
 * @hime5 sarashina-equipment.hooks.lib.workspace-scan.entry-kind-schema
 */
const EntryKindSchema = Schema.Enum({
  workspace: "workspace",
  dependency: "dependency",
} as const);
type EntryKind = typeof EntryKindSchema.Type;

/** @hime5 sarashina-equipment.hooks.lib.workspace-scan.scanned-entry */
export interface ScannedEntry {
  readonly id: string;
  readonly root: string;
  readonly kind: EntryKind;
  readonly name: string;
  readonly directory: string;
  readonly description: string;
  readonly hash: string;
}

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.workspace-scan.build-entry-input */
interface BuildEntryInput {
  readonly root: string;
  readonly kind: EntryKind;
  readonly name: string;
  readonly directory: string;
  readonly description: string;
}

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.workspace-scan.scan-batch */
interface ScanBatch {
  readonly entries: readonly ScannedEntry[];
  readonly ownNames: readonly string[];
  readonly wantedDeps: readonly (readonly [string, string])[];
}

const hashContent = Effect.fn(function* hashContent(text: string) {
  const digest = yield* Digest.Digest;
  return yield* digest.digestHex(Digest.sha256, new TextEncoder().encode(text));
});

const clipText = (text: string): string => {
  const chars = codePointsOf(Str.trim(text));
  return Arr.join(Arr.take(chars, README_CAP), "");
};

const readReadmeExcerpt = Effect.fn(function* readReadmeExcerpt(directory: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const content = yield* fs
    .readFileString(path.join(directory, "README.md"))
    .pipe(Effect.tapError(Effect.logDebug), Effect.option);
  if (Option.isNone(content)) {
    return "";
  }
  const blocks = pipe(
    Str.split(content.value, "\n\n"),
    Arr.map(Str.trim),
    Arr.filter(
      (block) =>
        Str.isNonEmpty(block) &&
        !Str.startsWith("#")(block) &&
        !Str.startsWith("<!--")(block) &&
        !Str.startsWith("!")(block),
    ),
  );
  return Arr.head(blocks).pipe(
    Option.map(clipText),
    Option.getOrElse(() => ""),
  );
});

const detectPackageRoot = Effect.fn(function* detectPackageRoot(
  current: string,
  packageRoot: Option.Option<string>,
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  if (Option.isNone(packageRoot) && (yield* fs.exists(path.join(current, PACKAGE_JSON_FILE)))) {
    return Option.some(current);
  }
  return packageRoot;
});

const findRootStep = Effect.fn(function* findRootStep(
  startDir: string,
  current: string,
  packageRoot: Option.Option<string>,
): Effect.fn.Return<string, PlatformError.PlatformError, FileSystem.FileSystem | Path.Path> {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  if (yield* fs.exists(path.join(current, PNPM_WORKSPACE_FILE))) {
    return current;
  }
  const nextPkg = yield* detectPackageRoot(current, packageRoot);
  const parent = path.dirname(current);
  if (parent === current) {
    return Option.getOrElse(nextPkg, () => path.resolve(startDir));
  }
  return yield* findRootStep(startDir, parent, nextPkg);
});

/** @internal */
export const findProjectRoot = Effect.fn(function* findProjectRoot(startDir: string) {
  const path = yield* Path.Path;
  return yield* findRootStep(startDir, path.resolve(startDir), Option.none());
});

const entryIdOf = (input: BuildEntryInput): string => {
  if (input.kind === EntryKindSchema.enums.workspace) {
    return `${input.root}:${input.directory}`;
  }
  return `${input.root}:dep:${input.name}`;
};

const buildEntry = Effect.fn(function* buildEntry(input: BuildEntryInput) {
  const trimmed = clipText(input.description);
  const hash = yield* hashContent(`${input.kind}\n${input.name}\n${input.directory}\n${trimmed}`);
  const entry: ScannedEntry = {
    id: entryIdOf(input),
    root: input.root,
    kind: input.kind,
    name: input.name,
    directory: input.directory,
    description: trimmed,
    hash,
  };
  return entry;
});

const depPairsFrom = (
  deps: Readonly<Record<string, string>> | undefined,
  devDeps: Readonly<Record<string, string>> | undefined,
  fromDir: string,
): readonly (readonly [string, string])[] => {
  const empty: Readonly<Record<string, string>> = {};
  const merged = {
    ...Option.getOrElse(Option.fromUndefinedOr(deps), () => empty),
    ...Option.getOrElse(Option.fromUndefinedOr(devDeps), () => empty),
  };
  return pipe(
    Rec.toEntries(merged),
    Arr.filter(([, ver]) => !Str.startsWith(WORKSPACE_PROTOCOL)(ver)),
    Arr.map(([dep]): readonly [string, string] => [dep, fromDir]),
  );
};

const readWorkspacePatterns = (root: string): Effect.Effect<Option.Option<readonly string[]>> =>
  Effect.tryPromise({
    try: () => readWorkspaceManifest(root),
    catch: (cause) => inputError(`Failed to read workspace manifest: ${String(cause)}`),
  }).pipe(
    Effect.map((manifest) =>
      Option.flatMap(Option.fromNullishOr(manifest), (found) =>
        Option.fromUndefinedOr(found.packages),
      ),
    ),
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => Option.none<readonly string[]>()),
  );

const joinDescription = (pkgDesc: string | undefined, readme: string): string => {
  const base = Option.getOrElse(Option.fromUndefinedOr(pkgDesc), () => "");
  return pipe([base, readme], Arr.filter(Str.isNonEmpty), Arr.join(" — "));
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.workspace-scan.root-manifest-parts */
interface RootManifestParts {
  readonly meta: typeof PackageMetaSchema.Type;
  readonly deps: typeof PackageDepsSchema.Type;
}

const rootBatchFromManifest = Effect.fn(function* rootBatchFromManifest(
  root: string,
  manifest: RootManifestParts,
) {
  const path = yield* Path.Path;
  const readme = yield* readReadmeExcerpt(root);
  const desc = joinDescription(manifest.meta.description, readme);
  const wantedDeps = depPairsFrom(manifest.deps.dependencies, manifest.deps.devDependencies, root);
  if (Str.isEmpty(desc)) {
    return { entries: [], ownNames: [], wantedDeps };
  }
  const name = Option.getOrElse(Option.fromUndefinedOr(manifest.meta.name), () =>
    path.basename(root),
  );
  const entry = yield* buildEntry({
    root,
    kind: EntryKindSchema.enums.workspace,
    name,
    directory: ".",
    description: desc,
  });
  return { entries: [entry], ownNames: [], wantedDeps };
});

const scanRootPackage = Effect.fn(function* scanRootPackage(root: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const raw = yield* fs
    .readFileString(path.join(root, PACKAGE_JSON_FILE))
    .pipe(Effect.tapError(Effect.logDebug), Effect.option);
  const meta = pipe(raw, Option.flatMap(decodePackageMeta));
  const deps = pipe(raw, Option.flatMap(decodePackageDeps));
  if (Option.isNone(meta) || Option.isNone(deps)) {
    return { entries: [], ownNames: [], wantedDeps: [] };
  }
  return yield* rootBatchFromManifest(root, { meta: meta.value, deps: deps.value });
});

const readDepDescription = Effect.fn(function* readDepDescription(depDir: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const raw = yield* fs
    .readFileString(path.join(depDir, PACKAGE_JSON_FILE))
    .pipe(Effect.tapError(Effect.logDebug), Effect.option);
  return pipe(
    raw,
    Option.flatMap(decodePackageMeta),
    Option.flatMap((pkg) => Option.fromUndefinedOr(pkg.description)),
  );
});

const scanDependencyEntry = Effect.fn(function* scanDependencyEntry(
  root: string,
  name: string,
  fromDir: string,
) {
  const path = yield* Path.Path;
  const depDir = path.join(fromDir, NODE_MODULES_DIRECTORY, name);
  const descOpt = yield* readDepDescription(depDir);
  if (Option.isNone(descOpt) || Str.isEmpty(Str.trim(descOpt.value))) {
    return Option.none<ScannedEntry>();
  }
  const entry = yield* buildEntry({
    root,
    kind: EntryKindSchema.enums.dependency,
    name,
    directory: path.relative(root, depDir),
    description: descOpt.value,
  });
  return Option.some(entry);
});

const buildWorkspaceEntry = Effect.fn(function* buildWorkspaceEntry(
  root: string,
  proj: Project,
  rel: string,
) {
  const readme = yield* readReadmeExcerpt(proj.rootDir);
  const desc = joinDescription(proj.manifest.description, readme);
  if (Str.isEmpty(desc)) {
    return [] as readonly ScannedEntry[];
  }
  const name = Option.getOrElse(Option.fromUndefinedOr(proj.manifest.name), () => rel);
  const entry = yield* buildEntry({
    root,
    kind: EntryKindSchema.enums.workspace,
    name,
    directory: rel,
    description: desc,
  });
  return [entry] as readonly ScannedEntry[];
});

const scanSingleProject = Effect.fn(function* scanSingleProject(root: string, proj: Project) {
  const path = yield* Path.Path;
  const relRaw = path.relative(root, proj.rootDir);
  let rel = ".";
  if (Str.isNonEmpty(relRaw)) {
    rel = relRaw;
  }
  const entries = yield* buildWorkspaceEntry(root, proj, rel);
  const wantedDeps = depPairsFrom(
    proj.manifest.dependencies,
    proj.manifest.devDependencies,
    proj.rootDir,
  );
  return {
    entries,
    ownNames: Option.toArray(Option.fromUndefinedOr(proj.manifest.name)),
    wantedDeps,
  };
});

const scanProjectList = Effect.fn(function* scanProjectList(
  root: string,
  patterns: readonly string[],
) {
  const projects = yield* Effect.tryPromise({
    try: () => findWorkspaceProjectsNoCheck(root, { patterns: [...patterns] }),
    catch: (cause) => inputError(`Failed to find workspace projects: ${String(cause)}`),
  }).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => []),
  );
  if (Arr.isReadonlyArrayEmpty(projects)) {
    return yield* scanRootPackage(root);
  }
  const batches = yield* Effect.forEach(projects, (proj) => scanSingleProject(root, proj), {
    concurrency: READ_CONCURRENCY,
  });
  return {
    entries: pipe(
      batches,
      Arr.flatMap((batch) => batch.entries),
    ),
    ownNames: pipe(
      batches,
      Arr.flatMap((batch) => batch.ownNames),
    ),
    wantedDeps: pipe(
      batches,
      Arr.flatMap((batch) => batch.wantedDeps),
    ),
  };
});

const collectRootBatch = (
  root: string,
  patternsOpt: Option.Option<readonly string[]>,
): Effect.Effect<
  ScanBatch,
  PlatformError.PlatformError,
  FileSystem.FileSystem | Path.Path | Digest.Digest
> => {
  if (Option.isSome(patternsOpt) && Arr.isReadonlyArrayNonEmpty(patternsOpt.value)) {
    return scanProjectList(root, patternsOpt.value);
  }
  return scanRootPackage(root);
};

/** @internal */
export const scanWorkspacesAndDeps = Effect.fn(function* scanWorkspacesAndDeps(startDir: string) {
  const root = yield* findProjectRoot(startDir);
  const patternsOpt = yield* readWorkspacePatterns(root);
  const batch = yield* collectRootBatch(root, patternsOpt);
  const ownSet = new Set(batch.ownNames);
  const depItems = pipe(
    batch.wantedDeps,
    Arr.dedupeWith((left, right) => left[START_OFFSET] === right[START_OFFSET]),
    Arr.filter(([name]) => !ownSet.has(name)),
  );
  const depResults = yield* Effect.forEach(
    depItems,
    ([name, fromDir]) => scanDependencyEntry(root, name, fromDir),
    { concurrency: READ_CONCURRENCY },
  );
  const combined = [...batch.entries, ...Arr.getSomes(depResults)];
  return { root, entries: Arr.dedupeWith(combined, (left, right) => left.id === right.id) };
});
