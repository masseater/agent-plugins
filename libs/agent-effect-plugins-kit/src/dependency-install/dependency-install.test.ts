import { pathToFileURL } from "node:url";

import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { defineHook, definePlugin, pluginFiles } from "@r_masseater/agent-effect-plugins";
import { updateWorkspaceManifest } from "@r_masseater/pnpm-files/pnpm";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  Record,
  String as Str,
  pipe,
} from "effect";

import { dependencyInstall } from "./index.ts";

type DependencyInstall = Awaited<ReturnType<typeof dependencyInstall>>;

/** @hime5 agent-effect-plugins-kit.test.dependency-install.patch-file */
const PATCH_FILE = "patches/effect@4.2.1.patch";

/** @hime5 agent-effect-plugins-kit.test.dependency-install.patch */
const PATCH = "--- a/index.js\n+++ b/index.js\n";

const pluginEntry = Effect.fn(function* pluginEntry() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fs.makeTempDirectoryScoped({ prefix: "dependency-install-" });
  const plugin = path.join(root, "plugins/guard");
  yield* updateWorkspaceManifest(root, {
    packages: ["plugins/*"],
    registry: "https://registry.example/",
    patchedDependencies: { "effect@4.2.1": PATCH_FILE },
  });
  yield* fs.makeDirectory(path.join(root, "patches"));
  yield* fs.writeFileString(path.join(root, PATCH_FILE), PATCH);
  yield* fs.makeDirectory(plugin, { recursive: true });
  yield* fs.writeFileString(path.join(plugin, "package.json"), '{ "name": "guard" }');
  return pathToFileURL(path.join(plugin, "plugin.ts")).href;
});

const filesWith = Effect.fn(function* filesWith(
  entry: string,
  install: Partial<DependencyInstall>,
) {
  const guard = defineHook({
    entry: new URL("./hooks/guard.ts", entry).href,
    on: { PreToolUse: { tools: ["Bash"] } },
    run: () => Effect.succeed({}),
  });
  return yield* pluginFiles(definePlugin({ entry, hooks: [guard], ...install }), { name: "guard" });
});

const textAt = (files: DependencyInstall["files"], wanted: string): string =>
  pipe(
    files,
    Arr.findFirst(({ path }) => path === wanted),
    Option.match({ onNone: () => "", onSome: ({ text }) => text }),
  );

/** @hime5 agent-effect-plugins-kit.test.dependency-install.installer-calls */
const INSTALLER_CALLS = {
  "hooks/hooks.json": `"\${CLAUDE_PLUGIN_ROOT}/hooks/install-deps.sh", "guard.ts"`,
  "hooks.json": `"\${PLUGIN_ROOT}/hooks/install-deps.sh", "guard.ts"`,
};

const startsThroughTheInstaller = (files: DependencyInstall["files"]): boolean =>
  Str.isNonEmpty(textAt(files, "hooks/install-deps.sh")) &&
  pipe(
    Record.toEntries(INSTALLER_CALLS),
    Arr.every(([file, call]) => pipe(textAt(files, file), Str.includes(call))),
  );

/** @hime5 agent-effect-plugins-kit.test.dependency-install.adds-the-installer */
const addsTheInstaller = Effect.gen(function* addsTheInstaller() {
  const entry = yield* pluginEntry();
  const install = yield* Effect.promise(() => dependencyInstall(entry));
  const files = yield* filesWith(entry, install);

  expect(startsThroughTheInstaller(files)).toBe(true);
  expect(textAt(files, "hooks/install-deps.sh")).toContain("registry: https://registry.example/");
  expect(textAt(files, "hooks/patches/effect-4.2.1.patch")).toBe(PATCH);
});

/** @hime5 agent-effect-plugins-kit.test.dependency-install.rejects-a-plugin-without-the-installer */
const rejectsAPluginWithoutTheInstaller = Effect.gen(function* rejectsWithoutTheInstaller() {
  const entry = yield* pluginEntry();
  const files = yield* filesWith(entry, {});

  expect(startsThroughTheInstaller(files)).toBe(false);
});

layer(nodeServices)("skill task: install-plugin-dependencies", (it) => {
  it.effect("starts the hooks through an installer that carries the workspace settings", () =>
    Effect.scoped(addsTheInstaller),
  );

  it.effect("tells a plugin whose hooks start without the installer", () =>
    Effect.scoped(rejectsAPluginWithoutTheInstaller),
  );
});
