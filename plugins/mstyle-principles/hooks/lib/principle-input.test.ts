import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { describe, expect, it, layer } from "@effect/vitest";
import { Array as Arr, Effect, FileSystem, pipe } from "effect";

import { directoriesAbove, filePathOf } from "./principle-input.ts";

describe("filePathOf", () => {
  it("takes the path of a file or a notebook", () => {
    expect(filePathOf({ tool_input: { file_path: "/a" } })).toBe("/a");
    expect(filePathOf({ tool_input: { notebook_path: "/b" } })).toBe("/b");
    expect(filePathOf({ tool_input: {} })).toBe("");
  });
});

layer(nodeServices)("directoriesAbove", (test) => {
  test.effect("marks the directories that hold a PRINCIPLE.md and the repository root", () =>
    Effect.gen(function* marks() {
      const fs = yield* FileSystem.FileSystem;
      const root = yield* fs.makeTempDirectoryScoped();
      yield* fs.makeDirectory(`${root}/.git`);
      yield* fs.makeDirectory(`${root}/src`);
      yield* fs.writeFileString(`${root}/src/PRINCIPLE.md`, "");
      const directories = yield* directoriesAbove(`${root}/src/a.ts`);
      const own = pipe(
        directories,
        Arr.filter(({ path }) => path === root || path === `${root}/src`),
      );

      expect(own).toStrictEqual([
        { path: `${root}/src`, principle: true, root: false },
        { path: root, principle: false, root: true },
      ]);
    }),
  );
});
