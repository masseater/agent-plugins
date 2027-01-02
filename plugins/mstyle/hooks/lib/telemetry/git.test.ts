import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, FileSystem, Option } from "effect";

import { gitOutput } from "./git.ts";

layer(nodeServices)("gitOutput", (test) => {
  test.effect("trims the output and gives nothing when git fails", () =>
    Effect.gen(function* asksGit() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped();
      const version = yield* gitOutput(dir, ["--version"]);
      const failed = yield* gitOutput(dir, ["rev-parse", "HEAD"]);

      expect(Option.getOrElse(version, () => "")).toMatch(/^git version \S+/u);
      expect(failed).toStrictEqual(Option.none());
    }),
  );
});
