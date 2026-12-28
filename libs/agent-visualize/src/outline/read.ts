import { readDraft } from "@r_masseater/schema-dsl";
import { Array as Arr, Effect, FileSystem, Option, Path, pipe } from "effect";

import { requireFile } from "#/document/index.ts";
import type { Outline, Page } from "#/outline-vocabulary/index.ts";

import { outlineLanguage } from "./language.ts";

/** @hime5 agent-visualize.outline.contents */
export interface Contents {
  readonly dir: string;
  readonly name: string;
  readonly outline: Outline;
}

/** @hime5 agent-visualize.outline.placed */
export interface Placed {
  readonly page: Page;
  readonly group: Option.Option<string>;
  readonly trail: readonly string[];
}

/** @internal */
export const readOutline = Effect.fn(function* readOutline(file: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  yield* requireFile(file, `${file} does not exist`);
  const source = yield* fs.readFileString(file);
  const outline = yield* readDraft(outlineLanguage, source, file);
  return { dir: path.dirname(file), name: path.basename(file), outline } satisfies Contents;
});

const placed = (
  pages: readonly Page[],
  group: Option.Option<string>,
  trail: readonly string[],
): readonly Placed[] =>
  pipe(
    pages,
    Arr.flatMap((page) => [
      { page, group, trail },
      ...placed(page.pages ?? [], group, [...trail, page.title]),
    ]),
  );

export const placePages = ({ groups }: Outline): readonly Placed[] =>
  pipe(
    groups,
    Arr.flatMap((group) => {
      const title = Option.fromUndefinedOr(group.title);
      return placed(group.pages, title, Option.toArray(title));
    }),
  );
