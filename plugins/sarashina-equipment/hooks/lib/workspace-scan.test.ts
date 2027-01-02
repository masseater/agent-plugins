import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, FileSystem, Layer, Path, Record as Rec, pipe } from "effect";
import { Digest } from "effect/crypto";

import { scanWorkspacesAndDeps } from "./workspace-scan.ts";

/** @hime5 sarashina-equipment.hooks.lib.workspace-scan.test.root-manifest */
const ROOT_MANIFEST = '{"name":"scanned-root","description":"Root package"}';

const repositoryWith = Effect.fn(function* repositoryWith(files: Readonly<Record<string, string>>) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fs.makeTempDirectoryScoped();
  yield* Effect.forEach(
    Rec.toEntries(files),
    ([name, text]) => fs.writeFileString(path.join(root, name), text),
    { concurrency: 1 },
  );
  return root;
});

layer(Layer.mergeAll(nodeServices, Digest.layerWebCrypto))("scanWorkspacesAndDeps", (test) => {
  test.effect("reads the root package of a repository without workspaces", () =>
    Effect.gen(function* withoutWorkspaces() {
      const root = yield* repositoryWith({ "package.json": ROOT_MANIFEST });
      const { entries } = yield* scanWorkspacesAndDeps(root);

      expect(
        pipe(
          entries,
          Arr.map(({ name }) => name),
        ),
      ).toStrictEqual(["scanned-root"]);
    }),
  );

  test.effect("fails when the workspace manifest cannot be read", () =>
    Effect.gen(function* brokenManifest() {
      const root = yield* repositoryWith({
        "package.json": ROOT_MANIFEST,
        "pnpm-workspace.yaml": "packages: libs",
      });
      const failure = yield* scanWorkspacesAndDeps(root).pipe(Effect.flip);

      expect(failure.message).toContain("Failed to read workspace manifest");
    }),
  );
});
