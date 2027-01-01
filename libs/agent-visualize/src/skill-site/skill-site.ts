import { Array as Arr, Effect, Path, pipe } from "effect";

import { expandDirectories } from "./expand-directories.ts";
import { readBooks } from "./read-book.ts";
import { skillSite } from "./site.ts";
import { writeFiles } from "./write-files.ts";

/** @internal */
export const writeSkillSite = Effect.fn(function* writeSkillSite(input: {
  readonly packages: readonly string[];
  readonly out: string;
  readonly landing: boolean;
}) {
  const path = yield* Path.Path;
  const directories = yield* expandDirectories(input.packages);
  const { books, skipped } = yield* readBooks(
    pipe(
      directories,
      Arr.map((directory) => path.resolve(directory)),
    ),
  );
  const files = yield* skillSite({ books, landing: input.landing });
  yield* writeFiles(path.resolve(input.out), files);
  return { books: books.length, files: files.length, skipped };
});
