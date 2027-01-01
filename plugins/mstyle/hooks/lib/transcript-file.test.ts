import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, FileSystem } from "effect";

import { readFrom } from "./transcript-file.ts";

/** @hime5 mstyle.hooks.lib.transcript-file.test.offset */
const OFFSET = 2;

layer(nodeServices)("readFrom", (test) => {
  test.effect("gives what follows the offset, and nothing for a missing file", () =>
    Effect.gen(function* readsRest() {
      const fs = yield* FileSystem.FileSystem;
      const file = yield* fs.makeTempFileScoped();
      yield* fs.writeFileString(file, "a\nb\n");
      const rest = yield* readFrom(file, OFFSET);
      const missing = yield* readFrom(`${file}-none`, OFFSET);

      expect([new TextDecoder().decode(rest), new TextDecoder().decode(missing)]).toStrictEqual([
        "b\n",
        "",
      ]);
    }),
  );
});
