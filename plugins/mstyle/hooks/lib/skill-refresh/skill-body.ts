import { baseName, withoutLeadingNewline } from "@r_masseater/quinvaro";
import { Array as Arr, Option, String as Str, pipe } from "effect";
import { fromMarkdown } from "mdast-util-from-markdown";
import { frontmatterFromMarkdown } from "mdast-util-frontmatter";
import { frontmatter } from "micromark-extension-frontmatter";

/** @hime5 mstyle.hooks.lib.skill-body.sole-count */
const SOLE_COUNT = 1;

/** @hime5 mstyle.hooks.lib.skill-body.final-offset */
const FINAL_OFFSET = 1;

/** @hime5 mstyle.hooks.lib.skill-body.step */
const STEP = 1;

/** @hime5 mstyle.hooks.lib.skill-body.number-base */
const NUMBER_BASE = 1;

/** @hime5 mstyle.hooks.lib.skill-body.adjacent-offset */
const ADJACENT_OFFSET = 1;
/** @hime5 mstyle.hooks.lib.skill-body.start-index */
const START_INDEX = 0;
/** @hime5 mstyle.hooks.lib.skill-body.folder-offset */
const FOLDER_OFFSET = 3;
/** @hime5 mstyle.hooks.lib.skill-body.arguments-prefix */
const ARGUMENTS_PREFIX = "\n\nARGUMENTS: ";
/** @hime5 mstyle.hooks.lib.skill-body.generation-marker */
const GENERATION_MARKER = "~g";
/** @hime5 mstyle.hooks.lib.skill-body.skill-dir */
const SKILL_DIR = `\${CLAUDE_SKILL_DIR}`;
/** @hime5 mstyle.hooks.lib.skill-body.plugin-root */
const PLUGIN_ROOT = `\${CLAUDE_PLUGIN_ROOT}`;
/** @hime5 mstyle.hooks.lib.skill-body.plugin-data */
const PLUGIN_DATA = `\${CLAUDE_PLUGIN_DATA}`;

/** @hime5 mstyle.hooks.lib.skill-body.base-prefix */
export const BASE_PREFIX = "Base directory for this skill: ";

/** @hime5 mstyle.hooks.lib.skill-body.delivered */
export interface Delivered {
  readonly dir: string;
  readonly body: string;
}

const stripTrailingSlashes = (value: string): string => {
  let current = value;
  while (current.length > SOLE_COUNT && Str.endsWith("/")(current)) {
    current = Str.slice(START_INDEX, current.length - FINAL_OFFSET)(current);
  }
  return current;
};

const posixDirname = (filePath: string): string => {
  const trimmed = stripTrailingSlashes(filePath);
  if (trimmed === "/") {
    return "/";
  }
  return pipe(
    Str.lastIndexOf("/")(trimmed),
    Option.map((slash) => {
      if (slash === START_INDEX) {
        return "/";
      }
      return stripTrailingSlashes(Str.slice(START_INDEX, slash)(trimmed));
    }),
    Option.getOrElse(() => "."),
  );
};

const isDigits = (text: string): boolean =>
  Str.isNonEmpty(text) &&
  pipe(
    Arr.fromIterable(text),
    Arr.every((char) => char >= "0" && char <= "9"),
  );

export const stripGeneration = (folder: string): string =>
  pipe(
    Str.lastIndexOf(GENERATION_MARKER)(folder),
    Option.filter((index) => isDigits(Str.slice(index + GENERATION_MARKER.length)(folder))),
    Option.map((index) => Str.slice(START_INDEX, index)(folder)),
    Option.getOrElse(() => folder),
  );

const yamlEndOffset = (file: string): Option.Option<number> => {
  const options = {
    extensions: [frontmatter(["yaml"])],
    mdastExtensions: [frontmatterFromMarkdown(["yaml"])],
  };
  const first = Option.fromNullishOr(fromMarkdown(file, options).children.at(START_INDEX));
  if (Option.isNone(first) || first.value.type !== "yaml") {
    return Option.none();
  }
  return Option.fromNullishOr(first.value.position).pipe(
    Option.flatMap((position) => Option.fromNullishOr(position.end.offset)),
  );
};

const stripFrontmatter = (file: string): string =>
  Option.match(yamlEndOffset(file), {
    onNone: () => file,
    onSome: (offset) => withoutLeadingNewline(Str.slice(offset)(file)),
  });

const stripArgumentsLine = (body: string): string => {
  const trimmed = Str.trimEnd(body);
  return pipe(
    Str.lastIndexOf(ARGUMENTS_PREFIX)(trimmed),
    Option.filter(
      (index) => !Str.includes("\n")(Str.slice(index + ARGUMENTS_PREFIX.length)(trimmed)),
    ),
    Option.map((index) => Str.slice(START_INDEX, index)(trimmed)),
    Option.getOrElse(() => body),
  );
};

const pluginRootOf = (dir: string): Option.Option<string> => {
  const parent = posixDirname(dir);
  if (baseName(parent) !== "skills") {
    return Option.none();
  }
  const root = posixDirname(parent);
  return Option.liftPredicate(
    root,
    (value) => Str.isNonEmpty(value) && value !== "." && value !== "/",
  );
};

const syncedDataOf = (root: string): Option.Option<string> => {
  const synced = posixDirname(posixDirname(root));
  const plugins = posixDirname(synced);
  const folder = baseName(root);
  return pipe(
    Option.liftPredicate(
      stripGeneration(folder),
      () => baseName(synced) === "synced" && baseName(plugins) === "plugins",
    ),
    Option.map((name) => `${plugins}/data/${name}-synced`),
  );
};

/** @hime5 mstyle.hooks.lib.skill-body.folder */
type Folder = readonly [variable: string, folder: string];

const foldersOf = (dir: string): readonly Folder[] => {
  const root = pluginRootOf(dir);
  const data = pipe(root, Option.flatMap(syncedDataOf));
  return [
    [SKILL_DIR, dir],
    ...pipe(
      Option.toArray(root),
      Arr.map((folder): Folder => [PLUGIN_ROOT, folder]),
    ),
    ...pipe(
      Option.toArray(data),
      Arr.map((folder): Folder => [PLUGIN_DATA, folder]),
    ),
  ];
};

const replaced = (
  text: string,
  pairs: readonly (readonly [from: string, to: string])[],
): string => {
  let current = text;
  for (const [from, to] of pairs) {
    current = Str.replaceAll(from, to)(current);
  }
  return Str.trim(current);
};

export const keyOf = (dir: string): string => {
  const segments = Str.split("/")(dir);
  for (let index = 0; index + FOLDER_OFFSET < segments.length; index += STEP) {
    if (segments[index] === "plugins" && segments[index + NUMBER_BASE] === "synced") {
      const folderIndex = index + FOLDER_OFFSET;
      const folder = Arr.get(segments, folderIndex);
      if (Option.isSome(folder) && folderIndex + ADJACENT_OFFSET < segments.length) {
        const stripped = stripGeneration(folder.value);
        if (stripped !== folder.value) {
          return Arr.join(
            [
              ...segments.slice(START_INDEX, folderIndex),
              stripped,
              ...segments.slice(folderIndex + ADJACENT_OFFSET),
            ],
            "/",
          );
        }
      }
    }
  }
  return dir;
};

export const portable = (text: string, dir: string): string =>
  replaced(
    text,
    pipe(
      foldersOf(dir),
      Arr.map(([variable, folder]) => [folder, variable] as const),
    ),
  );

export const rendered = (file: string, dir: string): string =>
  replaced(stripFrontmatter(file), foldersOf(dir));

export const deliveredOf = (content: string): Option.Option<Delivered> => {
  if (!Str.startsWith(BASE_PREFIX)(content)) {
    return Option.none();
  }
  return pipe(
    Str.indexOf("\n")(content),
    Option.map((end): Delivered => ({
      dir: pipe(content, Str.slice(BASE_PREFIX.length, end), Str.trim),
      body: pipe(content, Str.slice(end + ADJACENT_OFFSET), stripArgumentsLine, Str.trim),
    })),
  );
};
