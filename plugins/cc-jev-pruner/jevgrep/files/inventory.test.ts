import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, FileSystem, Layer, Path } from "effect";
import { Digest } from "effect/crypto";

import { makeReader } from "./filesystem.ts";
import { inventory } from "./inventory.ts";

/** @hime5 cc-jev-pruner.jevgrep-inventory-test.policy */
const POLICY = { hidden: false, noIgnore: false, includeDependencies: false, exclude: [] };

/** @hime5 cc-jev-pruner.jevgrep-inventory-test.one-file */
const ONE_FILE = 1;

layer(Layer.mergeAll(nodeServices, Digest.layerWebCrypto))("inventory", (it) => {
  it.effect("counts the files a search may read without asking the model", () =>
    Effect.gen(function* counted() {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const root = yield* fs.makeTempDirectoryScoped({ prefix: "jevgrep-inventory-" });
      yield* fs.writeFileString(path.join(root, "notes.md"), "# Notes\n");
      const reader = yield* makeReader(root, POLICY, []);
      const result = yield* inventory(reader);

      expect([result.status, result.files]).toStrictEqual(["complete", ONE_FILE]);
    }).pipe(Effect.scoped),
  );
});
