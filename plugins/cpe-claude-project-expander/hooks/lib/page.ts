import { sha256Of } from "@r_masseater/quinvaro";
import {
  Array as Arr,
  Boolean as Bool,
  Effect,
  Option,
  Predicate,
  Schema,
  String as Str,
  pipe,
} from "effect";

import { EditSchema, halves } from "./memory.ts";
import type { Change, Edit } from "./memory.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page.version-length */
const VERSION_LENGTH = 12;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page.start */
const START = 0;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page.page-schema */
export const PageSchema = Schema.Struct({
  version: Schema.String,
  at: Schema.String,
  gone: Schema.Boolean,
  waiting: Schema.Array(EditSchema),
});
export type PageState = typeof PageSchema.Type;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page.page */
export interface Page extends PageState {
  readonly text: string;
}

export const NEW_PAGE: Page = { version: "", at: "", gone: true, waiting: [], text: "" };

/** @internal */
export const versionOf = Effect.fn(function* versionOf(text: string) {
  const digest = yield* sha256Of(text);
  return Str.slice(START, VERSION_LENGTH)(digest);
});

const appended = (text: string, added: string): string =>
  Bool.match(Str.isEmpty(text) || Str.endsWith("\n")(text), {
    onTrue: () => `${text}${added}`,
    onFalse: () => `${text}\n${added}`,
  });

const edited = (text: string, { old, text: added }: Edit): string =>
  Option.match(Option.fromUndefinedOr(old), {
    onNone: () => appended(text, added),
    onSome: (replaced) =>
      Option.match(halves(text, replaced), {
        onNone: () => text,
        onSome: ([before, after]) => `${before}${added}${after}`,
      }),
  });

const fits = Effect.fn(function* fits(page: Page, edit: Edit) {
  if (page.gone || edit.from !== page.version) {
    return false;
  }
  const before = yield* versionOf(page.text);
  const after = yield* versionOf(edited(page.text, edit));
  return before !== page.version || after === edit.to;
});

const settled = (page: Page): Effect.Effect<Page> =>
  Effect.gen(function* settle() {
    const waiting = pipe(
      page.waiting,
      Arr.filter(({ at }) => at > page.at),
    );
    const next = yield* Effect.findFirst(waiting, (edit) => fits(page, edit));
    if (Option.isNone(next)) {
      return { ...page, waiting };
    }
    const edit = next.value;
    return yield* settled({
      version: edit.to,
      at: edit.at,
      gone: false,
      text: edited(page.text, edit),
      waiting,
    });
  });

const isOld = (page: Page, change: Exclude<Change, { readonly kind: "edit" }>): boolean =>
  change.at <= page.at ||
  (change.kind === "whole" &&
    change.version !== page.version &&
    Predicate.isNotUndefined(change.updated) &&
    change.updated < page.at);

/** @internal */
export const applied = Effect.fn(function* applied(page: Page, change: Change) {
  if (change.kind === "edit") {
    return yield* settled({ ...page, waiting: [...page.waiting, change.edit] });
  }
  if (isOld(page, change)) {
    return page;
  }
  const waiting = pipe(
    page.waiting,
    Arr.filter(({ at }) => at > change.at),
  );
  if (change.kind === "delete") {
    return { ...NEW_PAGE, at: change.at, waiting };
  }
  const { version, at, text } = change;
  return yield* settled({ version, at, gone: false, text, waiting });
});
