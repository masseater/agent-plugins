import { markdownTable } from "@r_masseater/quinvaro";
import { Array as Arr, Effect, Option, Schema, String as Str, pipe } from "effect";

import { push } from "./git.ts";
import type { Home } from "./place.ts";
import { branchOf, commitFiles, fetchTree, readFile } from "./store.ts";
import type { Bytes, Tree } from "./store.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.main */
const MAIN = "main";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.file */
const FILE = "README.md";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.row */
const ROW = "| [";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.withheld-file */
const WITHHELD_FILE = "redact.json";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.ignored-file */
const IGNORED_FILE = "ignore.json";

const decodeNames = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Array(Schema.String)));

const namesIn = Effect.fn(function* namesIn(tree: Tree, file: string) {
  const text = yield* readFile(tree, file);
  return pipe(
    text,
    Option.flatMap((found) => decodeNames(found)),
    Option.getOrElse((): readonly string[] => []),
  );
});

/** @internal */
export const leftOut = Effect.fn(function* leftOut(directory: string) {
  const tree = yield* fetchTree(directory, MAIN);
  const withheld = yield* namesIn(tree, WITHHELD_FILE);
  const ignored = yield* namesIn(tree, IGNORED_FILE);
  return { withheld, ignored };
});

const linkOf = ({ repository, project }: Home): string =>
  `https://github.com/${repository}/tree/${branchOf(project)}`;

const pageWith = (home: Home, name: string, page: string): string => {
  const link = linkOf(home);
  const others = pipe(
    Str.split("\n")(page),
    Arr.filter(Str.startsWith(ROW)),
    Arr.filter((line) => !Str.includes(`(${link})`)(line)),
  );
  const table = markdownTable(["プロジェクト", "ID"])([
    { プロジェクト: `[${name}](${link})`, ID: home.project },
  ]);
  return pipe(["# 保存したプロジェクト", "", table, ...others, ""], Arr.join("\n"));
};

/** @internal */
export const listProject = Effect.fn(function* listProject(
  directory: string,
  home: Home,
  name: string,
) {
  const tree = yield* fetchTree(directory, MAIN);
  const before = yield* readFile(tree, FILE);
  const page: Bytes = pageWith(
    home,
    name,
    Option.getOrElse(before, () => ""),
  );
  const files = new Map([[FILE, Option.some(page)]]);
  const commit = yield* commitFiles(tree, files, `${name} を一覧に載せる`);
  yield* push(directory, commit, MAIN);
});
