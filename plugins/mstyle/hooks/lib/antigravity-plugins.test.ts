import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, FileSystem, Option } from "effect";

import { antigravityPluginPresent, nonEmptyText, readJsonFile } from "./antigravity-plugins.ts";

/** @hime5 mstyle.hooks.lib.antigravity-plugins.test.plugin */
const PLUGIN = "demo";

const makeDirs = Effect.fn(function* makeDirs() {
  const fs = yield* FileSystem.FileSystem;
  const root = yield* fs.makeTempDirectoryScoped();
  const dirs = {
    geminiConfigDir: `${root}/config`,
    projectDir: `${root}/project`,
    homeDir: `${root}/home`,
  };
  const plugin = `${dirs.projectDir}/.agents/plugins/${PLUGIN}`;
  yield* fs.makeDirectory(plugin, { recursive: true });
  yield* fs.makeDirectory(dirs.geminiConfigDir, { recursive: true });
  yield* fs.writeFileString(`${plugin}/plugin.json`, "{}");
  return dirs;
});

layer(nodeServices)("antigravityPluginPresent", (test) => {
  test.effect("finds a plugin of the project until config.json turns it off", () =>
    Effect.gen(function* finds() {
      const fs = yield* FileSystem.FileSystem;
      const dirs = yield* makeDirs();
      const found = yield* antigravityPluginPresent(PLUGIN, dirs);
      const other = yield* antigravityPluginPresent("other", dirs);
      yield* fs.writeFileString(
        `${dirs.geminiConfigDir}/config.json`,
        '{"plugins":{"demo":{"enabled":false}}}',
      );
      const off = yield* antigravityPluginPresent(PLUGIN, dirs);

      expect([found, other, off]).toStrictEqual([true, false, false]);
    }),
  );
});

layer(nodeServices)("readJsonFile", (test) => {
  test.effect("gives nothing for a missing or broken file", () =>
    Effect.gen(function* givesNothing() {
      const fs = yield* FileSystem.FileSystem;
      const file = yield* fs.makeTempFileScoped();
      yield* fs.writeFileString(file, "{");
      const broken = yield* readJsonFile(file);
      const missing = yield* readJsonFile(`${file}-none`);

      expect([broken, missing, nonEmptyText(Option.some(" "))]).toStrictEqual([
        Option.none(),
        Option.none(),
        Option.none(),
      ]);
    }),
  );
});
