import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, FileSystem, Record as Rec, Ref } from "effect";

import { gitOutput } from "./git.ts";
import { targetsIn } from "./repositories.ts";
import type { Repositories } from "./repositories.ts";

layer(nodeServices)("targetsIn", (test) => {
  test.effect("names the repository of a file by its remote and remembers it", () =>
    Effect.gen(function* namesRepository() {
      const fs = yield* FileSystem.FileSystem;
      const root = yield* fs.makeTempDirectoryScoped();
      yield* gitOutput(root, ["init"]);
      yield* gitOutput(root, ["remote", "add", "origin", "https://github.com/o/r.git"]);
      const repositories: Repositories = yield* Ref.make({});
      const targets = yield* targetsIn(repositories, [`${root}/a.ts`, `${root}/src/b.ts`]);
      const known = yield* Ref.get(repositories);

      expect(targets).toStrictEqual([
        { repo: "o/r", path: "a.ts" },
        { repo: "o/r", path: "src/b.ts" },
      ]);
      expect(Rec.keys(known)).toStrictEqual([root]);
    }),
  );
});
