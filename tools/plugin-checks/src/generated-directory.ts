import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  Record as Rec,
  String as Str,
  pipe,
} from "effect";

/** @hime5 plugin-checks.generated-directory.concurrency */
const CONCURRENCY = 4;
/** @hime5 plugin-checks.generated-directory.separator */
const SEPARATOR = "/";

/**
 * @hime5 plugin-checks.generated-directory.files
 * @internal
 */
export type Files = Readonly<Record<string, string>>;

const currentIn = Effect.fn(function* currentIn(directory: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const entries = yield* fs
    .readDirectory(directory, { recursive: true })
    .pipe(
      Effect.catchReason("PlatformError", "NotFound", () => Effect.succeed<readonly string[]>([])),
    );
  const read = yield* Effect.forEach(
    entries,
    (name) =>
      fs
        .readFileString(path.join(directory, name))
        .pipe(
          Effect.tapError(Effect.logDebug),
          Effect.option,
          Effect.map(
            Option.map((text) => [Str.replaceAll(path.sep, SEPARATOR)(name), text] as const),
          ),
        ),
    { concurrency: CONCURRENCY },
  );
  return Rec.fromEntries(Arr.getSomes(read));
});

const sameFiles = (current: Files, expected: Files): boolean =>
  Rec.size(current) === Rec.size(expected) &&
  pipe(
    Rec.toEntries(expected),
    Arr.every(([name, text]) => Option.contains(Rec.get(current, name), text)),
  );

const rewrite = Effect.fn(function* rewrite(directory: string, current: Files, expected: Files) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const stale = pipe(
    Rec.keys(current),
    Arr.filter((name) => !Rec.has(expected, name)),
  );
  yield* Effect.forEach(stale, (name) => fs.remove(path.join(directory, name)), {
    concurrency: CONCURRENCY,
    discard: true,
  });
  yield* Effect.forEach(
    Rec.toEntries(expected),
    ([name, text]) => {
      const file = path.join(directory, name);
      return fs
        .makeDirectory(path.dirname(file), { recursive: true })
        .pipe(Effect.andThen(fs.writeFileString(file, text)));
    },
    { concurrency: CONCURRENCY, discard: true },
  );
});

/** @internal */
export const syncDirectory = Effect.fn(function* syncDirectory(directory: string, expected: Files) {
  const current = yield* currentIn(directory);
  if (sameFiles(current, expected)) {
    return false;
  }
  yield* rewrite(directory, current, expected).pipe(Effect.mapError(({ message }) => message));
  return true;
});
