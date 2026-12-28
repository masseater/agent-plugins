import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, Path } from "effect";

import { modsIn } from "./mods.ts";

const { repositoryWithMod } = skillsTest;

/** @hime5 agent-plugins.mods-test.lists-only-mods */
const listsOnlyMods = Effect.gen(function* listsOnlyMods() {
  const path = yield* Path.Path;
  const root = yield* repositoryWithMod("export const register = () => 1;\n");
  const mods = yield* modsIn(root);
  const plugin = path.join(root, "plugins/mod");

  expect(mods).toStrictEqual([{ plugin, directory: path.join(plugin, "hooks/") }]);
});

layer(nodeServices)("mods", (it) => {
  it.effect("lists only the plugins whose hooks file names modules", () =>
    Effect.scoped(listsOnlyMods),
  );
});
