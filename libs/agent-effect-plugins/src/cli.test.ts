import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, Exit, FileSystem, Path, String as Str, pipe } from "effect";
import { Command } from "effect/cli";

import { defineHook } from "#/claude/index.ts";
import { pluginFiles } from "#/define-plugin/index.ts";

import { command } from "./cli.ts";

/** @hime5 agent-effect-plugins.test.cli.package-json */
const PACKAGE_JSON = `{ "name": "guard", "private": true }`;

/** @hime5 agent-effect-plugins.test.cli.plugin-source */
const PLUGIN_SOURCE = "export const plugin = { entry: import.meta.url };\n";

/** @hime5 agent-effect-plugins.test.cli.hand-written */
const HAND_WRITTEN = `{ "hooks": {} }\n`;

const run = Command.runWith(command, { version: "0.0.0" });

/** @hime5 agent-effect-plugins.test.cli.guard */
const guard = defineHook({
  entry: "file:///plugin/hooks/guard.ts",
  on: { PreToolUse: { tools: ["Bash"] } },
  run: () => Effect.succeed({}),
});

const unhookedPlugin = Effect.fn(function* unhookedPlugin() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const directory = yield* fs.makeTempDirectoryScoped({ prefix: "agent-effect-plugins-cli-" });
  const hooked = { entry: "file:///plugin/plugin.ts", hooks: [guard] };
  const generated = yield* pluginFiles(hooked, { name: "guard" });
  const files = [
    ...generated,
    { path: "package.json", text: PACKAGE_JSON },
    { path: "plugin.ts", text: PLUGIN_SOURCE },
  ];
  yield* Effect.forEach(
    files,
    (file) => {
      const target = path.join(directory, file.path);
      return fs
        .makeDirectory(path.dirname(target), { recursive: true })
        .pipe(Effect.andThen(fs.writeFileString(target, file.text)));
    },
    { concurrency: 1, discard: true },
  );
  return directory;
});

const hooksFilesIn = Effect.fn(function* hooksFilesIn(directory: string) {
  const fs = yield* FileSystem.FileSystem;
  const files = yield* fs.readDirectory(directory, { recursive: true });
  return pipe(files, Arr.filter(Str.endsWith("hooks.json")));
});

/** @hime5 agent-effect-plugins.test.cli.deletes-orphaned-hooks-files */
const deletesOrphanedHooksFiles = Effect.gen(function* deletesOrphanedHooksFiles() {
  const directory = yield* unhookedPlugin();
  yield* run(["sync", directory]);
  const left = yield* hooksFilesIn(directory);
  const checked = yield* Effect.exit(run(["check", directory]));

  expect(left).toStrictEqual([]);
  expect(Exit.isSuccess(checked)).toBe(true);
});

/** @hime5 agent-effect-plugins.test.cli.fails-on-orphaned-hooks-files */
const failsOnOrphanedHooksFiles = Effect.gen(function* failsOnOrphanedHooksFiles() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const directory = yield* unhookedPlugin();
  const file = path.join(directory, "hooks/hooks.json");
  const orphaned = yield* fs.readFileString(file);
  yield* run(["sync", directory]);
  yield* fs.writeFileString(file, orphaned);
  const checked = yield* Effect.exit(run(["check", directory]));

  expect(Exit.isFailure(checked)).toBe(true);
});

/** @hime5 agent-effect-plugins.test.cli.keeps-hand-written-hooks-files */
const keepsHandWrittenHooksFiles = Effect.gen(function* keepsHandWrittenHooksFiles() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const directory = yield* unhookedPlugin();
  const file = path.join(directory, "hooks.json");
  yield* fs.writeFileString(file, HAND_WRITTEN);
  yield* run(["sync", directory]);
  yield* run(["check", directory]);
  const text = yield* fs.readFileString(file);

  expect(text).toBe(HAND_WRITTEN);
});

layer(nodeServices)("agent-effect-plugins", (test) => {
  test.effect("sync deletes the hooks files that plugin.ts no longer makes", () =>
    deletesOrphanedHooksFiles.pipe(Effect.scoped),
  );

  test.effect("check fails on a hooks file that plugin.ts no longer makes", () =>
    failsOnOrphanedHooksFiles.pipe(Effect.scoped),
  );

  test.effect("check and sync leave a hooks file that a person wrote", () =>
    keepsHandWrittenHooksFiles.pipe(Effect.scoped),
  );
});
