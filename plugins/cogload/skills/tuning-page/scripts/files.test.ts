import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, FileSystem, Order, Path, Record as Rec } from "effect";

import { filesIn, packUnserved, removeByExtension } from "./files.ts";

/** @hime5 cogload.tuning-page.files.test.built */
const BUILT: Readonly<Record<string, string>> = {
  "index.html": "<title>page</title>",
  "tuning-page.js": "export {};",
  "halyard.bin": "hull",
  "sound/start.mp3": "start",
  "sound/theme.mp3": "theme",
  "textures/sky.ktx2": "sky",
};

/** @hime5 cogload.tuning-page.files.test.built-page */
const builtPage = Effect.gen(function* builtPage() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fs.makeTempDirectoryScoped({ prefix: "tuning-page-" });
  yield* Effect.forEach(
    Rec.toEntries(BUILT),
    Effect.fn(function* writeBuilt([name, text]) {
      const file = path.join(root, name);
      yield* fs.makeDirectory(path.dirname(file), { recursive: true });
      yield* fs.writeFileString(file, text);
    }),
    { concurrency: 1 },
  );
  return root;
});

const namesIn = Effect.fn(function* namesIn(root: string) {
  const names = yield* filesIn(root);
  return Arr.sort(names, Order.String);
});

layer(nodeServices)("files of a built page", (test) => {
  test.effect("turns the files an artifact refuses to serve into base64 text", () =>
    Effect.gen(function* packs() {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const root = yield* builtPage;
      const packed = yield* packUnserved(root);
      const names = yield* namesIn(root);
      const hull = yield* fs.readFileString(path.join(root, "halyard.bin.txt"));

      expect(Arr.sort(packed, Order.String)).toStrictEqual(["halyard.bin", "sky.ktx2"]);
      expect(names).toStrictEqual([
        "halyard.bin.txt",
        "index.html",
        "sound/start.mp3",
        "sound/theme.mp3",
        "textures/sky.ktx2.txt",
        "tuning-page.js",
      ]);
      expect(hull).toBe("aHVsbA==");
    }),
  );

  test.effect("removes the files with the listed extensions", () =>
    Effect.gen(function* removes() {
      const root = yield* builtPage;
      yield* removeByExtension(root, ["mp3", "ktx2"]);
      const names = yield* namesIn(root);

      expect(names).toStrictEqual(["halyard.bin", "index.html", "tuning-page.js"]);
    }),
  );

  test.effect("removes nothing when no extension is listed", () =>
    Effect.gen(function* keeps() {
      const root = yield* builtPage;
      yield* removeByExtension(root, []);
      const names = yield* namesIn(root);

      expect(names).toStrictEqual(Arr.sort(Rec.keys(BUILT), Order.String));
    }),
  );
});
