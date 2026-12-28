import { defineLanguage } from "@r_masseater/schema-dsl";
import type { checkDraft } from "@r_masseater/schema-dsl";
import { Array as Arr, pipe } from "effect";

import { OutlineSchema } from "#/outline-vocabulary/index.ts";
import type { Outline, Page } from "#/outline-vocabulary/index.ts";

type Rule = Parameters<typeof checkDraft<Outline>>[0]["rules"][number];

/** @hime5 agent-visualize.outline.listed-file */
interface ListedFile {
  readonly file: string;
  readonly path: readonly (string | number)[];
}

/** @hime5 agent-visualize.outline.root-url */
const ROOT_URL = "file:///";

const listed = (
  pages: readonly Page[],
  path: readonly (string | number)[],
): readonly ListedFile[] =>
  pipe(
    pages,
    Arr.flatMap((page, index) => {
      const here = [...path, "pages", index];
      return [{ file: page.file, path: [...here, "file"] }, ...listed(page.pages ?? [], here)];
    }),
  );

const samePage = (one: ListedFile, other: ListedFile): boolean =>
  new URL(one.file, ROOT_URL).href === new URL(other.file, ROOT_URL).href;

const listedOnce: Rule = {
  name: "listed-once",
  describe: "every file is listed once",
  check: ({ groups }) => {
    const files = pipe(
      groups,
      Arr.flatMap((group, index) => listed(group.pages, ["groups", index])),
    );
    return pipe(
      files,
      Arr.filter((page, index) =>
        pipe(
          Arr.take(files, index),
          Arr.some((earlier) => samePage(earlier, page)),
        ),
      ),
      Arr.map(({ file, path }) => ({ path, message: `"${file}" is already listed above` })),
    );
  },
};

/** @hime5 agent-visualize.outline.language */
export const outlineLanguage = defineLanguage<Outline>({
  name: "outline",
  from: "@r_masseater/agent-visualize/site",
  nodes: { outline: OutlineSchema },
  roots: ["outline"],
  schema: OutlineSchema,
  rules: [listedOnce],
  outputs: {},
});
