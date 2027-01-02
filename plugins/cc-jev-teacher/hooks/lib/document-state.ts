import { MARKDOWN_EXTENSION, SKILL_FILE } from "@r_masseater/glossary";
import { hasExtension, toPosix } from "@r_masseater/quinvaro";
import { Array as Arr, Effect, FileSystem, Option, Path, String as Str, pipe } from "effect";

import { existing, readText } from "./files.ts";
import { repositoryOf } from "./repository.ts";
import type { Repository } from "./repository.ts";
import { configDir } from "./scratch.ts";

/** @hime5 cc-jev-teacher.hooks-lib-document-state.prose-extensions */
const PROSE_EXTENSIONS: ReadonlySet<string> = new Set([
  MARKDOWN_EXTENSION,
  ".mdx",
  ".markdown",
  ".txt",
]);
/** @hime5 cc-jev-teacher.hooks-lib-document-state.installed */
const INSTALLED = ["skills/*/SKILL.md", "plugins/cache/*/*/*/skills/*/SKILL.md"];
/** @hime5 cc-jev-teacher.hooks-lib-document-state.limit */
const LIMIT = 12_000;
/** @hime5 cc-jev-teacher.hooks-lib-document-state.start-offset */
const START_OFFSET = 0;
/** @hime5 cc-jev-teacher.hooks-lib-document-state.final-offset */
const FINAL_OFFSET = 1;

/** @hime5 cc-jev-teacher.hooks-lib-document-state.passed-count */
const PASSED_COUNT = 1;
/** @hime5 cc-jev-teacher.hooks-lib-document-state.skill-folder-depth */
const SKILL_FOLDER_DEPTH = 2;
/** @hime5 cc-jev-teacher.hooks-lib-document-state.skills-root-depth */
const SKILLS_ROOT_DEPTH = 3;
/** @hime5 cc-jev-teacher.hooks-lib-document-state.sequential */
const sequential = { concurrency: 1 } as const;

export const isProseFile = (filePath: string): boolean =>
  hasExtension(PROSE_EXTENSIONS)(Str.toLowerCase(toPosix(filePath)));

const clipped = (text: string): string => Str.slice(START_OFFSET, LIMIT)(text);

const skillNameOf = (file: string): readonly string[] => {
  const segments = pipe(
    file,
    Str.replaceAll("\\", "/"),
    Str.split("/"),
    Arr.filter(Str.isNonEmpty),
  );
  if (
    segments.length >= SKILLS_ROOT_DEPTH &&
    segments.at(-SKILLS_ROOT_DEPTH) === "skills" &&
    segments.at(-FINAL_OFFSET) === SKILL_FILE
  ) {
    return Option.fromNullishOr(segments.at(-SKILL_FOLDER_DEPTH)).pipe(
      Option.filter(Str.isNonEmpty),
      Option.toArray,
    );
  }
  return [];
};

const skillsOf = Effect.fn(function* skillsOf(repositoryFiles: readonly string[]) {
  const fs = yield* FileSystem.FileSystem;
  const root = yield* configDir;
  const installed = yield* fs.glob(INSTALLED, { root }).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed((): readonly string[] => []),
  );
  return pipe(
    [...repositoryFiles, ...installed],
    Arr.flatMap(skillNameOf),
    Arr.dedupe,
    Arr.join("\n"),
  );
});

const directoriesOf = (file: string): readonly string[] =>
  pipe(
    Str.split("/")(file),
    Arr.dropRight(PASSED_COUNT),
    Arr.scan("", (prefix, segment) => `${prefix}${segment}/`),
    Arr.drop(PASSED_COUNT),
  );

/** @hime5 cc-jev-teacher.hooks-lib-document-state.mentioning */
interface Mentioning {
  readonly root: string;
  readonly from: string;
  readonly document: string;
}

const stripTrailingSlash = (entry: string): string => {
  if (Str.endsWith("/")(entry)) {
    return Str.slice(START_OFFSET, -FINAL_OFFSET)(entry);
  }
  return entry;
};

const mentionOf = (path: Path.Path, mentioning: Mentioning, entry: string): readonly string[] => {
  const bare = stripTrailingSlash(entry);
  const fromDocument = path.relative(mentioning.from, path.join(mentioning.root, bare));
  const relative =
    Str.isNonEmpty(fromDocument) &&
    fromDocument !== bare &&
    Str.includes(fromDocument)(mentioning.document);
  if (relative) {
    return [`${entry} (${fromDocument}${Str.slice(bare.length)(entry)} from the document)`];
  }
  const named =
    !Str.endsWith("/")(entry) && Str.includes(path.basename(entry))(mentioning.document);
  if (Str.includes(bare)(mentioning.document) || named) {
    return [entry];
  }
  return [];
};

const mentionedOf = Effect.fn(function* mentionedOf(
  repository: Repository,
  file: string,
  document: string,
) {
  const path = yield* Path.Path;
  const mentioning = { root: repository.root, from: path.dirname(file), document };
  return pipe(
    [...repository.files, ...pipe(repository.files, Arr.flatMap(directoriesOf))],
    Arr.dedupe,
    Arr.flatMap((entry) => mentionOf(path, mentioning, entry)),
    Arr.join("\n"),
    clipped,
  );
});

const repositoryFor = Effect.fn(function* repositoryFor(file: string, isSkill: boolean) {
  const path = yield* Path.Path;
  const fs = yield* FileSystem.FileSystem;
  const found = yield* repositoryOf(file);
  if (Option.isSome(found)) {
    return found.value;
  }
  const root = path.dirname(file);
  if (!isSkill) {
    return { root, files: [] } satisfies Repository;
  }
  const files = yield* fs.readDirectory(root, { recursive: true }).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed((): readonly string[] => []),
  );
  return { root, files } satisfies Repository;
});

const realOf = Effect.fn(function* realOf(file: string) {
  const fs = yield* FileSystem.FileSystem;
  return yield* fs.realPath(file).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => file),
  );
});

const otherSection = Effect.fn(function* otherSection(
  repository: Repository,
  real: string,
  file: string,
) {
  const path = yield* Path.Path;
  const absolute = path.join(repository.root, file);
  const present = yield* existing(absolute);
  if (!isProseFile(absolute) || !present) {
    return [];
  }
  const resolved = yield* realOf(absolute);
  if (resolved === real) {
    return [];
  }
  const text = yield* readText(absolute);
  return [`# ${file}\n${text}`];
});

const otherDocuments = Effect.fn(function* otherDocuments(repository: Repository, file: string) {
  const real = yield* realOf(file);
  const sections = yield* Effect.forEach(
    repository.files,
    (other) => otherSection(repository, real, other),
    sequential,
  );
  return pipe(Arr.flatten(sections), Arr.join("\n\n"), clipped);
});

/** @internal */
export const documentStateOf = Effect.fn(function* documentStateOf(file: string, isSkill: boolean) {
  const path = yield* Path.Path;
  const text = yield* readText(file);
  const document = clipped(text);
  const repository = yield* repositoryFor(file, isSkill);
  return {
    file: path.relative(repository.root, file),
    document,
    repository_files: yield* mentionedOf(repository, file, document),
    available_skills: yield* skillsOf(repository.files),
    other_documents: yield* otherDocuments(repository, file),
  };
});
