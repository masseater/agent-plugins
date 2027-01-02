import {
  Array as Arr,
  Boolean as Bool,
  Effect,
  Option,
  Predicate,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";

import { pretty } from "#hooks/lib/place.ts";
import { inputText, jsonLinesIn, resultText } from "#hooks/lib/recording/index.ts";
import type { ToolEvent } from "#hooks/lib/recording/index.ts";
import { namesUnder } from "#hooks/lib/storage/index.ts";
import type { Draft } from "#hooks/lib/storage/index.ts";
import { isAnswered } from "#hooks/lib/told.ts";
import type { News, Told } from "#hooks/lib/told.ts";

import { changeOf } from "./memory.ts";
import type { Change } from "./memory.ts";
import { NEW_PAGE, PageSchema, applied, versionOf } from "./page.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.folder */
const FOLDER = "mirrors";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.memory */
const MEMORY = "memory";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.instructions */
export const INSTRUCTIONS = "instructions.md";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.gone */
const GONE = "gone";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.read-only */
const READ_ONLY = "memory/channel_private/managed/";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.read-settings */
export const READ_SETTINGS = "mcp__hearthbot__get_project_settings";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.write-settings */
const WRITE_SETTINGS = "mcp__hearthbot__update_project_settings";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.first-pages */
const FIRST_PAGES = "memory.json";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.first-settings */
const FIRST_SETTINGS = "settings.md";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.mirror-schema */
const MirrorSchema = Schema.Struct({
  ...PageSchema.fields,
  wrote: Schema.String,
  agreed: Schema.String,
});
type Mirror = typeof MirrorSchema.Type;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.mirrors */
type Mirrors = Readonly<Record<string, Mirror>>;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.incoming */
export interface Incoming extends News {
  readonly text: Option.Option<string>;
  readonly known: boolean;
}

const decodeMirrors = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Record(Schema.String, MirrorSchema)),
);
const decodeFirstPages = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Record(Schema.String, PageSchema)),
);
const decodeSettings = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Struct({ instructions: Schema.String })),
);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.new-mirror */
const NEW_MIRROR: Mirror = { ...NEW_PAGE, wrote: "", agreed: GONE };

export const mirrorFile = (project: string): string => `${FOLDER}/${project}.json`;
export const mirrorFolder = (project: string): string => `${FOLDER}/${project}`;
const textFile = (project: string, page: string): string => `${mirrorFolder(project)}/${page}`;

const markOf = Effect.fn(function* markOf(text: Option.Option<string>) {
  if (Option.isNone(text)) {
    return GONE;
  }
  return yield* versionOf(Str.trimEnd(text.value));
});

const instructionsIn = (text: string): Option.Option<string> =>
  pipe(
    jsonLinesIn(text),
    Arr.findFirst((line) => decodeSettings(line)),
    Option.map(({ instructions }) => instructions),
  );

/** @internal */
export const readMirrors = Effect.fn(function* readMirrors(draft: Draft, project: string) {
  const text = yield* draft.read(mirrorFile(project));
  return pipe(
    text,
    Option.flatMap((found) => decodeMirrors(found)),
    Option.getOrElse((): Mirrors => ({})),
  );
});

const putText = Effect.fn(function* putText(
  draft: Draft,
  file: string,
  text: Option.Option<string>,
) {
  if (Option.isSome(text)) {
    return yield* draft.set(file, text.value);
  }
  const before = yield* draft.read(file);
  if (Option.isSome(before)) {
    return yield* draft.remove(file);
  }
  return yield* Effect.void;
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.named */
type Named = readonly [string, Mirror];

const firstPages = Effect.fn(function* firstPages(
  draft: Draft,
  project: string,
  pages: Readonly<Record<string, typeof PageSchema.Type>>,
) {
  return yield* Effect.forEach(
    Rec.toEntries(pages),
    Effect.fnUntraced(function* adopted([path, page]) {
      const file = `${MEMORY}${path}`;
      const shared = yield* draft.read(file);
      yield* putText(draft, textFile(project, file), shared);
      const agreed = yield* markOf(shared);
      return [file, { ...page, wrote: "", agreed }] satisfies Named;
    }),
    { concurrency: 1 },
  );
});

const firstInstructions = Effect.fn(function* firstInstructions(draft: Draft, project: string) {
  const settings = yield* draft.read(FIRST_SETTINGS);
  const instructions = pipe(
    settings,
    Option.flatMap((text) => instructionsIn(text)),
  );
  if (Option.isNone(instructions)) {
    return [];
  }
  const shared = yield* draft.read(INSTRUCTIONS);
  if (Option.isNone(shared)) {
    yield* draft.set(INSTRUCTIONS, instructions.value);
  }
  yield* draft.set(textFile(project, INSTRUCTIONS), instructions.value);
  const agreed = yield* markOf(instructions);
  return [[INSTRUCTIONS, { ...NEW_MIRROR, gone: false, agreed }] satisfies Named];
});

/** @internal */
export const adoptFirst = Effect.fn(function* adoptFirst(draft: Draft, project: string) {
  const text = yield* draft.read(FIRST_PAGES);
  const pages = pipe(
    text,
    Option.flatMap((found) => decodeFirstPages(found)),
  );
  if (Option.isNone(pages)) {
    return;
  }
  const memory = yield* firstPages(draft, project, pages.value);
  const instructions = yield* firstInstructions(draft, project);
  const mirrors = Rec.fromEntries([...memory, ...instructions]);
  yield* draft.set(mirrorFile(project), pretty(mirrors));
  yield* draft.remove(FIRST_PAGES);
});

const wroteAt = (change: Change, { wrote }: Mirror): string => {
  if (change.kind === "edit" || ("updated" in change && Predicate.isNotUndefined(change.updated))) {
    return wrote;
  }
  return change.at;
};

const applyChange = Effect.fn(function* applyChange(
  draft: Draft,
  { project, page }: Readonly<{ project: string; page: string }>,
  change: Change,
) {
  const mirrors = yield* readMirrors(draft, project);
  const file = textFile(project, page);
  const before = mirrors[page] ?? NEW_MIRROR;
  const found = yield* draft.read(file);
  const text = Option.getOrElse(found, () => "");
  const { text: after, ...state } = yield* applied({ ...before, text }, change);
  const mirror = { ...state, wrote: wroteAt(change, before), agreed: before.agreed };
  yield* draft.set(mirrorFile(project), pretty({ ...mirrors, [page]: mirror }));
  const kept = Option.liftPredicate(after, () => !state.gone);
  yield* putText(draft, file, kept);
});

const settingsIn = (event: ToolEvent): Option.Option<string> => {
  if (event.name === READ_SETTINGS) {
    return instructionsIn(resultText(event.result));
  }
  return pipe(
    inputText(event, "instructions"),
    Option.filter(() => event.name === WRITE_SETTINGS),
  );
};

const settingsChange = Effect.fn(function* settingsChange(event: ToolEvent) {
  const text = settingsIn(event);
  if (event.failed || Option.isNone(text)) {
    return Option.none<Change>();
  }
  const version = yield* versionOf(text.value);
  const { at } = event;
  const whole = { kind: "whole", path: INSTRUCTIONS, at, version, text: text.value } as const;
  return Option.some(
    Bool.match(event.name === READ_SETTINGS, {
      onTrue: (): Change => ({ ...whole, updated: at }),
      onFalse: (): Change => whole,
    }),
  );
});

/** @internal */
export const applyPages = Effect.fn(function* applyPages(
  draft: Draft,
  project: string,
  event: ToolEvent,
) {
  const memory = changeOf(event);
  if (Option.isSome(memory)) {
    return yield* applyChange(
      draft,
      { project, page: `${MEMORY}${memory.value.path}` },
      memory.value,
    );
  }
  const settings = yield* settingsChange(event);
  if (Option.isSome(settings)) {
    return yield* applyChange(draft, { project, page: INSTRUCTIONS }, settings.value);
  }
  return yield* Effect.void;
});

/** @internal */
export const waitingPages = Effect.fn(function* waitingPages(draft: Draft, project: string) {
  const mirrors = yield* readMirrors(draft, project);
  return pipe(
    Rec.toEntries(mirrors),
    Arr.filter(([, { waiting }]) => Arr.isReadonlyArrayNonEmpty(waiting)),
    Arr.map(([page]) => Str.slice(MEMORY.length)(page)),
  );
});

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mirrors.meeting */
interface Meeting {
  readonly mirror: Mirror;
  readonly incoming: readonly Incoming[];
}

const met = Effect.fn(function* met(
  draft: Draft,
  { project, page, told }: Readonly<{ project: string; page: string; told: Told }>,
  found: Option.Option<Mirror>,
) {
  const mirror = Option.getOrElse(found, () => NEW_MIRROR);
  const shared = yield* draft.read(page);
  const mine = yield* draft.read(textFile(project, page));
  const [theirs, ours] = yield* Effect.all([markOf(shared), markOf(mine)], { concurrency: 1 });
  const news = { key: page, version: theirs };
  const settled = [ours, mirror.agreed];
  if (!Arr.contains(settled, theirs) && !isAnswered(told, news, mirror.wrote)) {
    return {
      mirror,
      incoming: [{ ...news, text: shared, known: Option.isSome(found) }],
    } satisfies Meeting;
  }
  yield* putText(draft, page, mine);
  return { mirror: { ...mirror, agreed: ours }, incoming: [] } satisfies Meeting;
});

/** @internal */
export const meetPages = Effect.fn(function* meetPages(draft: Draft, project: string, told: Told) {
  const mirrors = yield* readMirrors(draft, project);
  const stored = yield* namesUnder(draft.tree, MEMORY);
  const pages = pipe(
    [...stored, INSTRUCTIONS, ...Rec.keys(mirrors)],
    Arr.dedupe,
    Arr.filter((page) => !Str.startsWith(READ_ONLY)(page)),
  );
  const meetings = yield* Effect.forEach(
    pages,
    (page) =>
      Effect.map(met(draft, { project, page, told }, Rec.get(mirrors, page)), (meeting) => ({
        ...meeting,
        page,
      })),
    { concurrency: 1 },
  );
  const after = pipe(
    meetings,
    Arr.filter(({ page }) => Rec.has(mirrors, page)),
    Arr.map(({ page, mirror }) => [page, mirror] as const),
    Rec.fromEntries,
  );
  yield* draft.set(mirrorFile(project), pretty({ ...mirrors, ...after }));
  return pipe(
    meetings,
    Arr.flatMap(({ incoming }) => incoming),
  );
});

const disagreeing = ({ agreed: _agreed, ...mirror }: Mirror): Mirror => ({
  ...mirror,
  agreed: GONE,
});

export const withoutAgreement = (text: string): string =>
  pipe(
    decodeMirrors(text),
    Option.map((mirrors) => pipe(mirrors, Rec.map(disagreeing))),
    Option.match({ onNone: () => text, onSome: pretty }),
  );
