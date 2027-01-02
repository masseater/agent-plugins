import { Console, Effect, FileSystem, Option, pipe } from "effect";

import { directoriesOf, principleIn, rootMarkerIn } from "./principle-files.ts";
import type { Directory } from "./principle-files.ts";

/** @hime5 mstyle-principles.hooks.lib.principle-input.tool-use */
export type ToolUse = Readonly<{
  tool_input: Readonly<{ file_path?: string; notebook_path?: string }>;
}>;

export const filePathOf = ({ tool_input }: ToolUse): string =>
  pipe(
    Option.fromUndefinedOr(tool_input.file_path),
    Option.orElse(() => Option.fromUndefinedOr(tool_input.notebook_path)),
    Option.getOrElse(() => ""),
  );

const isThere = Effect.fn(function* isThere(path: string) {
  const fs = yield* FileSystem.FileSystem;
  return yield* fs.exists(path).pipe(
    Effect.tapError(({ message }) => Console.error(`mstyle-principles: ${message}`)),
    Effect.orElseSucceed(() => false),
  );
});

const directoryAt = Effect.fn(function* directoryAt(path: string) {
  const principle = yield* isThere(principleIn(path));
  const root = yield* isThere(rootMarkerIn(path));
  return { path, principle, root } satisfies Directory;
});

/** @internal */
export const directoriesAbove = (
  filePath: string,
): Effect.Effect<readonly Directory[], never, FileSystem.FileSystem> =>
  Effect.forEach(directoriesOf(filePath), directoryAt, { concurrency: "unbounded" });
