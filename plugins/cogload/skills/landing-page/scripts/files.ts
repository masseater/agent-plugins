import { Effect, FileSystem, Path, Schema } from "effect";

const taggedError = Schema.TaggedError;

export class FileMissing extends taggedError<FileMissing, { readonly brand: unique symbol }>()(
  "FileMissing",
  { file: Schema.String },
) {}

/** @internal */
export const requireFile = Effect.fn(function* requireFile(written: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const file = path.resolve(written);
  const present = yield* fs.exists(file);
  if (!present) {
    return yield* FileMissing.make({ file });
  }
  return file;
});
