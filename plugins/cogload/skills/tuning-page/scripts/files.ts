import { Array as Arr, Effect, FileSystem, Path } from "effect";
import { encode } from "effect/encoding/Base64";

/** @hime5 cogload.tuning-page.files.served */
const SERVED =
  "{html,js,mjs,css,json,map,svg,png,jpg,jpeg,gif,webp,avif,ico,woff,woff2,ttf,otf,txt,wasm,mp4,webm,ogv,mp3,ogg,oga,wav,weba,md,csv,webmanifest,xml,pdf}";

/** @hime5 cogload.tuning-page.files.at-once */
const AT_ONCE = { concurrency: 8 };

/** @internal */
export const filesIn = Effect.fn(function* filesIn(
  root: string,
  patterns: readonly string[] = ["**/*"],
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const names = yield* fs.glob([...patterns], { root });
  return yield* Effect.filter(
    names,
    Effect.fn(function* isFile(name) {
      const { type } = yield* fs.stat(path.join(root, name));
      return type === "File";
    }),
    AT_ONCE,
  );
});

/** @internal */
export const packUnserved = Effect.fn(function* packUnserved(root: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const names = yield* filesIn(root, ["**/*", `!**/*.${SERVED}`]);
  return yield* Effect.forEach(
    names,
    Effect.fn(function* pack(name) {
      const file = path.join(root, name);
      const bytes = yield* fs.readFile(file);
      yield* fs.writeFileString(`${file}.txt`, encode(bytes));
      yield* fs.remove(file);
      return path.basename(name);
    }),
    AT_ONCE,
  );
});

/** @internal */
export const removeByExtension = Effect.fn(function* removeByExtension(
  root: string,
  extensions: readonly string[],
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const found = yield* Effect.forEach(
    extensions,
    (extension) => filesIn(root, [`**/*.${extension}`]),
    AT_ONCE,
  );
  yield* Effect.forEach(Arr.flatten(found), (name) => fs.remove(path.join(root, name)), AT_ONCE);
});
