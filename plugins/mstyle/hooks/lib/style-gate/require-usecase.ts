import { launchesIn } from "@r_masseater/agent-effect-plugins-kit/shell";
import { MARKDOWN_EXTENSION } from "@r_masseater/glossary";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  Schema,
  String as Str,
  pipe,
} from "effect";

import { readJsonFile } from "#/hooks/lib/antigravity-plugins.ts";
import { STYLE_SKILL } from "#/hooks/lib/style-skill.ts";

/** @hime5 mstyle.hooks.lib.require-usecase.usecase-reason */
export const USECASE_REASON = `作業に合う ${STYLE_SKILL} の usecases を読むこと。`;

/** @hime5 mstyle.hooks.lib.require-usecase.changes */
const CHANGES = new Set(["Edit", "MultiEdit", "Write", "NotebookEdit"]);

/** @hime5 mstyle.hooks.lib.require-usecase.skills-dir */
const SKILLS_DIR = "skills";
/** @hime5 mstyle.hooks.lib.require-usecase.usecases-dir */
const USECASES_DIR = "usecases";
/** @hime5 mstyle.hooks.lib.require-usecase.document-length */
const DOCUMENT_LENGTH = 4;
/** @hime5 mstyle.hooks.lib.require-usecase.plugin-manifest */
const PLUGIN_MANIFEST = "plugin.json";
/** @hime5 mstyle.hooks.lib.require-usecase.own-root */
const OWN_ROOT = "../../..";

/** @hime5 mstyle.hooks.lib.require-usecase.named */
const Named = Schema.Struct({ name: Schema.Literal(STYLE_SKILL) });

const isOwnManifest = Schema.is(Named);

/** @hime5 mstyle.hooks.lib.require-usecase.usecase-file */
export interface UsecaseFile {
  readonly root: string;
  readonly document: string;
}

/** @hime5 mstyle.hooks.lib.require-usecase.read-call */
const ReadCall = Schema.Struct({
  type: Schema.Literal("tool_use"),
  name: Schema.Literal("Read"),
  input: Schema.Struct({ file_path: Schema.String }),
});

/** @hime5 mstyle.hooks.lib.require-usecase.bash-call */
const BashCall = Schema.Struct({
  type: Schema.Literal("tool_use"),
  name: Schema.Literal("Bash"),
  input: Schema.Struct({ command: Schema.String }),
});

const decodeRead = Schema.decodeUnknownOption(ReadCall);
const decodeBash = Schema.decodeUnknownOption(BashCall);

const isMarkdownFile = (file: string): boolean =>
  Str.endsWith(MARKDOWN_EXTENSION)(file) && file.length > MARKDOWN_EXTENSION.length;

const isUsecaseDocument = ([skills, skill, usecases, file]: readonly string[]): boolean =>
  skills === SKILLS_DIR &&
  Str.isNonEmpty(skill ?? "") &&
  usecases === USECASES_DIR &&
  isMarkdownFile(file ?? "");

const usecaseFileOf = (filePath: string): Option.Option<UsecaseFile> => {
  const parts = pipe(filePath, Str.replaceAll("\\", "/"), Str.split("/"));
  return pipe(
    Option.some(Arr.takeRight(parts, DOCUMENT_LENGTH)),
    Option.filter(isUsecaseDocument),
    Option.map((document) => ({
      root: pipe(parts, Arr.dropRight(DOCUMENT_LENGTH), Arr.join("/")),
      document: Arr.join(document, "/"),
    })),
  );
};

const wordsIn = (command: string): readonly string[] =>
  pipe(
    launchesIn(command),
    Arr.flatMap(({ words, redirects }) => [...words, ...redirects]),
  );

const filesRead = (call: unknown): readonly string[] =>
  pipe(
    decodeRead(call),
    Option.map(({ input }): readonly string[] => [input.file_path]),
    Option.orElse(() => Option.map(decodeBash(call), ({ input }) => wordsIn(input.command))),
    Option.getOrElse((): readonly string[] => []),
  );

export const usecaseFilesIn = (toolName: string, toolInput: unknown): readonly UsecaseFile[] =>
  pipe(
    filesRead({ type: "tool_use", name: toolName, input: toolInput }),
    Arr.map(usecaseFileOf),
    Arr.getSomes,
  );

const isReal = Effect.fn(function* isReal({ root, document }: UsecaseFile) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const plugin = pipe(
    Option.liftPredicate(root, path.isAbsolute),
    Option.getOrElse(() => path.join(import.meta.dirname, OWN_ROOT)),
  );
  const manifest = yield* readJsonFile(path.join(plugin, PLUGIN_MANIFEST));
  if (!Option.exists(manifest, isOwnManifest)) {
    return false;
  }
  return yield* fs.exists(path.join(plugin, document)).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => false),
  );
});

/** @internal */
export const readsUsecase = Effect.fn(function* readsUsecase(files: readonly UsecaseFile[]) {
  const real = yield* Effect.filter(files, isReal, { concurrency: 1 });
  return Arr.isReadonlyArrayNonEmpty(real);
});

export const usecaseRequirement = (toolName: string, read: boolean): Option.Option<string> =>
  Option.liftPredicate(USECASE_REASON, () => CHANGES.has(toolName) && !read);
