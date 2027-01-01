import { markdownTable } from "@r_masseater/quinvaro";
import {
  Array as Arr,
  Boolean as Bool,
  Config,
  DateTime,
  Effect,
  Equal,
  Option,
  Order,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";

import { fromLines, isTool, jsonLineIn } from "./event.ts";
import { push } from "./git.ts";
import { minute } from "./log.ts";
import { discard } from "./outbox.ts";
import type { Waiting } from "./outbox.ts";
import { UNSURE_FILE, inHome, nowIso, writeText, pretty } from "./place.ts";
import type { Home } from "./place.ts";
import type { State } from "./state.ts";
import { branchOf, commitFiles, fetchTree, readFile } from "./store.ts";
import type { Bytes, Tree } from "./store.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.main */
const MAIN = "main";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.page */
const PAGE = "README.md";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.file */
const FILE = "projects.json";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.list-projects */
const LIST_PROJECTS = "mcp__hearthbot__list_projects";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.day */
const DAY = { days: 1 };
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.date */
const DATE = "2026-12-28".length;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.withheld-file */
const WITHHELD_FILE = "redact.json";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.ignored-file */
const IGNORED_FILE = "ignore.json";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.member-schema */
const MemberSchema = Schema.Struct({
  account: Schema.String,
  archived: Schema.Boolean,
  at: Schema.String,
});
type Member = typeof MemberSchema.Type;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.entry-schema */
const EntrySchema = Schema.Struct({
  name: Schema.String,
  members: Schema.Record(Schema.String, MemberSchema),
});
type Entry = typeof EntrySchema.Type;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.catalog */
type Catalog = Readonly<Record<string, Entry>>;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.listing */
interface Listing {
  readonly at: string;
  readonly ids: readonly string[];
}

const decodeNames = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Array(Schema.String)));
const decodeCatalog = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Record(Schema.String, EntrySchema)),
);
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.listed-schema */
const ListedSchema = Schema.Struct({ project_id: Schema.String });
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.listing-schema */
const ListingSchema = Schema.Struct({
  projects: Schema.Array(ListedSchema),
  has_more: Schema.optionalKey(Schema.Boolean),
});
const decodeListing = Schema.decodeUnknownOption(Schema.fromJsonString(ListingSchema));

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.account-id */
const accountId = Config.String("CLAUDE_CODE_ACCOUNT_UUID").pipe(Config.withDefault(""));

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

const readCatalog = Effect.fn(function* readCatalog(tree: Tree) {
  const text = yield* readFile(tree, FILE);
  return pipe(
    text,
    Option.flatMap((found) => decodeCatalog(found)),
    Option.getOrElse((): Catalog => ({})),
  );
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.start */
const START = 0;

const dayOf = Str.slice(START, DATE);

const statusOf = ({ archived, at }: Omit<Member, "account">): string => {
  if (at === "") {
    return "未確認";
  }
  return Bool.match(archived, { onTrue: () => "アーカイブ済み", onFalse: () => "続いている" });
};

const pageOf = (catalog: Catalog, repository: string): string => {
  const rows = pipe(
    Rec.toEntries(catalog),
    Arr.sortBy(Order.mapInput(Order.String, ([, { name }]: readonly [string, Entry]) => name)),
    Arr.flatMap(([project, { name, members }]) =>
      pipe(
        Rec.toEntries(members),
        Arr.map(([id, { archived, at }]) => ({
          プロジェクト: `[${name}](https://github.com/${repository}/tree/${branchOf(project)})`,
          ID: id,
          状態: statusOf({ archived, at }),
          "確かめた日時（UTC）": minute(at),
        })),
      ),
    ),
  );
  const table = markdownTable(["プロジェクト", "ID", "状態", "確かめた日時（UTC）"])(rows);
  return `# 保存したプロジェクト\n\n${table}\n`;
};

const listingsIn = (turned: readonly Waiting[]): readonly Listing[] =>
  pipe(
    turned,
    Arr.flatMap(({ text }) => fromLines(text)),
    Arr.filter(isTool),
    Arr.filter(({ name, failed }) => name === LIST_PROJECTS && !failed),
    Arr.map((event) =>
      pipe(
        jsonLineIn(event),
        Arr.findFirst((line) => decodeListing(line)),
        Option.filter((listed) => listed.has_more !== true),
        Option.map(({ projects }) => ({
          at: event.at,
          ids: pipe(
            projects,
            Arr.map(({ project_id: id }) => id),
          ),
        })),
      ),
    ),
    Arr.getSomes,
  );

const memberAfter =
  ({ at, ids }: Listing, account: string) =>
  (member: Member, id: string): Member => {
    const listed = Arr.contains(ids, id);
    if (at <= member.at || (!listed && member.account !== account)) {
      return member;
    }
    return { account, archived: !listed, at };
  };

const withMembers = (catalog: Catalog, change: (member: Member, id: string) => Member): Catalog =>
  pipe(
    catalog,
    Rec.map(({ name, members }) => ({ name, members: pipe(members, Rec.map(change)) })),
  );

const withListing =
  (account: string) =>
  (catalog: Catalog, listing: Listing): Catalog =>
    withMembers(catalog, memberAfter(listing, account));

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.catalog.report */
interface Report {
  readonly state: State;
  readonly turned: readonly Waiting[];
}

const withSelf = (
  catalog: Catalog,
  { project, self }: Home,
  { state, now, account }: Readonly<{ state: State; now: string; account: string }>,
): Catalog => {
  const { members = {} } = catalog[project] ?? {};
  const before = Rec.get(members, self);
  const at = pipe(
    before,
    Option.filter((known) => !known.archived && dayOf(known.at) === dayOf(now)),
    Option.match({ onNone: () => now, onSome: (known) => known.at }),
  );
  const me = { account, archived: false, at };
  const unseen = pipe(
    state.projects,
    Arr.map((id) => [id, { account: "", archived: false, at: "" }] as const),
    Rec.fromEntries,
  );
  const all = { ...unseen, ...members, [self]: me };
  return { ...catalog, [project]: { name: state.name, members: all } };
};

const isUnsure = (catalog: Catalog, account: string, limit: string): boolean =>
  pipe(
    Rec.values(catalog),
    Arr.flatMap(({ members }) => Rec.values(members)),
    Arr.some((member) => member.account === account && !member.archived && member.at < limit),
  );

const askAgain = Effect.fn(function* askAgain(catalog: Catalog, account: string) {
  const now = yield* DateTime.now;
  const limit = pipe(now, DateTime.subtract(DAY), DateTime.formatIso);
  const file = yield* inHome(UNSURE_FILE);
  if (isUnsure(catalog, account, limit)) {
    return yield* writeText(file, "");
  }
  return yield* discard([file]);
});

const putCatalog = Effect.fn(function* putCatalog(
  tree: Tree,
  repository: string,
  { catalog, message }: Readonly<{ catalog: Catalog; message: string }>,
) {
  const files = new Map<string, Option.Option<Bytes>>([
    [FILE, Option.some(pretty(catalog))],
    [PAGE, Option.some(pageOf(catalog, repository))],
  ]);
  const commit = yield* commitFiles(tree, files, message);
  yield* push(tree.directory, commit, MAIN);
});

/** @internal */
export const updateCatalog = Effect.fn(function* updateCatalog(
  directory: string,
  home: Home,
  { state, turned }: Report,
) {
  const account = yield* accountId;
  const now = yield* nowIso;
  const tree = yield* fetchTree(directory, MAIN);
  const before = yield* readCatalog(tree);
  const listed = Arr.reduce(listingsIn(turned), before, withListing(account));
  const catalog = withSelf(listed, home, { state, now, account });
  if (!Equal.equals(catalog, before)) {
    yield* putCatalog(tree, home.repository, { catalog, message: `${state.name} を一覧に載せる` });
  }
  yield* askAgain(catalog, account);
});

/** @internal */
export const joinCatalog = Effect.fn(function* joinCatalog(
  directory: string,
  { repository, project, self }: Home,
) {
  const tree = yield* fetchTree(directory, MAIN);
  const before = yield* readCatalog(tree);
  const catalog = Rec.remove(before, self);
  if (self !== project && Rec.has(before, self)) {
    yield* putCatalog(tree, repository, { catalog, message: `${self} を ${project} にまとめる` });
  }
});

/** @internal */
export const markArchived = Effect.fn(function* markArchived(
  directory: string,
  repository: string,
  project: string,
) {
  const at = yield* nowIso;
  const tree = yield* fetchTree(directory, MAIN);
  const before = yield* readCatalog(tree);
  const catalog = withMembers(before, (member, id) =>
    Bool.match(id === project, {
      onTrue: () => ({ ...member, archived: true, at }),
      onFalse: () => member,
    }),
  );
  yield* putCatalog(tree, repository, { catalog, message: `${project} はアーカイブ済み` });
});
