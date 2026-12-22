import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { localStore } from "@r_masseater/node-repo/local-state";
import { Effect, FileSystem, Layer } from "effect";

/**
 * @hime5 cogload.related-skills.lib.store.test-helper.temporary-store
 * @internal
 */
export const temporaryStore = Layer.unwrap(
  Effect.gen(function* inTemporaryDirectory() {
    const fs = yield* FileSystem.FileSystem;
    const directory = yield* fs.makeTempDirectoryScoped({ prefix: "related-skills-" });
    return localStore({ in: directory, name: "related-skills" });
  }).pipe(Effect.orDie),
).pipe(Layer.provide(nodeServices));
