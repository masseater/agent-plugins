import { Array as Arr, Effect, Option, Record as Rec, Schema, pipe } from "effect";

import type { Draft } from "./draft.ts";
import type { ToolEvent } from "./event.ts";
import { changeOf } from "./memory.ts";
import type { Change } from "./memory.ts";
import { NEW_PAGE, PageSchema, applied } from "./page.ts";
import type { PageState } from "./page.ts";
import { pretty } from "./state.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.pages.file */
const FILE = "memory.json";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.pages.pages */
type Pages = Readonly<Record<string, PageState>>;

const decodePages = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Record(Schema.String, PageSchema)),
);

const pageFile = (path: string): string => `memory${path}`;

/** @internal */
export const readPages = Effect.fn(function* readPages(draft: Draft) {
  const text = yield* draft.read(FILE);
  return pipe(
    text,
    Option.flatMap((found) => decodePages(found)),
    Option.getOrElse((): Pages => ({})),
  );
});

const applyChange = Effect.fn(function* applyChange(draft: Draft, path: string, change: Change) {
  const pages = yield* readPages(draft);
  const file = pageFile(path);
  const text = yield* draft.read(file);
  const { text: after, ...state } = yield* applied(
    { ...NEW_PAGE, ...pages[path], text: Option.getOrElse(text, () => "") },
    change,
  );
  yield* draft.set(FILE, pretty({ ...pages, [path]: state }));
  if (!state.gone) {
    return yield* draft.set(file, after);
  }
  if (Option.isSome(text)) {
    return yield* draft.remove(file);
  }
  return yield* Effect.void;
});

/** @internal */
export const applyMemory = Effect.fn(function* applyMemory(draft: Draft, event: ToolEvent) {
  const change = changeOf(event);
  if (Option.isSome(change)) {
    yield* applyChange(draft, change.value.path, change.value);
  }
});

/** @internal */
export const waitingPages = Effect.fn(function* waitingPages(draft: Draft) {
  const pages = yield* readPages(draft);
  return pipe(
    Rec.toEntries(pages),
    Arr.filter(([, { waiting }]) => Arr.isReadonlyArrayNonEmpty(waiting)),
    Arr.map(([path]) => path),
  );
});
