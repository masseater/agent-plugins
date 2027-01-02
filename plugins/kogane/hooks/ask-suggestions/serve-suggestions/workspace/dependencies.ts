import type { Project } from "@pnpm/workspace.projects-reader";
import { NODE_MODULES_DIRECTORY, PACKAGE_JSON_FILE } from "@r_masseater/glossary";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  Record,
  Schema,
  String as Str,
  pipe,
} from "effect";

import { Kinds } from "#hooks/ask-suggestions/api/index.ts";

import type { Workspace } from "./workspaces.ts";

/** @hime5 kogane.hooks-workspace-dependencies.read-concurrency */
const READ_CONCURRENCY = 16;
/** @hime5 kogane.hooks-workspace-dependencies.workspace-protocol */
const WORKSPACE_PROTOCOL = "workspace:";

/** @hime5 kogane.hooks-workspace-dependencies.manifest-schema */
const Manifest = Schema.Struct({ description: Schema.optional(Schema.String) });

const decodeManifest = Schema.decodeUnknownOption(Schema.fromJsonString(Manifest));

/** @hime5 kogane.hooks-workspace-dependencies.wanted */
interface Wanted {
  readonly name: string;
  readonly from: string;
}

const wantedOf = ({ rootDir, manifest }: Project): readonly Wanted[] =>
  pipe(
    Record.toEntries({ ...manifest.dependencies, ...manifest.devDependencies }),
    Arr.filter(([, version]) => !Str.startsWith(WORKSPACE_PROTOCOL)(version)),
    Arr.map(([name]) => ({ name, from: rootDir })),
  );

const dependencyOf = Effect.fn(function* dependencyOf(root: string, { name, from }: Wanted) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const directory = path.join(from, NODE_MODULES_DIRECTORY, name);
  const text = yield* fs
    .readFileString(path.join(directory, PACKAGE_JSON_FILE))
    .pipe(Effect.tapError(Effect.logDebug), Effect.option);
  return pipe(
    text,
    Option.flatMap(decodeManifest),
    Option.flatMap(({ description }) => Option.fromUndefinedOr(description)),
    Option.filter((description) => Str.isNonEmpty(Str.trim(description))),
    Option.map((description): Workspace => ({
      kind: Kinds.enums.dependency,
      name,
      directory: path.relative(root, directory),
      description,
    })),
  );
});

/** @internal */
export const dependenciesIn = Effect.fn(function* dependenciesIn(
  root: string,
  projects: readonly Project[],
) {
  const own = new Set(
    pipe(
      projects,
      Arr.flatMap(({ manifest }) => Option.toArray(Option.fromUndefinedOr(manifest.name))),
    ),
  );
  const wanted = pipe(
    projects,
    Arr.flatMap(wantedOf),
    Arr.filter(({ name }) => !own.has(name)),
    Arr.dedupeWith((left, right) => left.name === right.name),
  );
  const found = yield* Effect.forEach(wanted, (each) => dependencyOf(root, each), {
    concurrency: READ_CONCURRENCY,
  });
  return Arr.getSomes(found);
});
