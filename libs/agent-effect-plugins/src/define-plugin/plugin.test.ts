import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect, Exit, Schema, pipe } from "effect";

import { defineHook } from "#/claude/index.ts";

import type { Launcher } from "./launcher.ts";
import type { PluginFile } from "./plugin-file.ts";
import { definePlugin, moduleFiles, pluginFiles } from "./plugin.ts";

/** @hime5 agent-effect-plugins.test.plugin.root */
const ROOT = "file:///repo/plugins/guard/";

/** @hime5 agent-effect-plugins.test.plugin.plugin-root */
const PLUGIN_ROOT = `\${CLAUDE_PLUGIN_ROOT}`;

/** @hime5 agent-effect-plugins.test.plugin.json-files */
const JSON_FILES = 2;

const decodeJson = Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Unknown));

/** @hime5 agent-effect-plugins.test.plugin.guard */
const guard = defineHook({
  entry: `${ROOT}hooks/guard.ts`,
  on: { PreToolUse: { tools: ["Bash", "mcp__x__a.b"] }, PostToolUse: { matcher: "^Read$" } },
  timeout: 10,
  run: () => Effect.succeed({}),
});

/** @hime5 agent-effect-plugins.test.plugin.telemetry */
const telemetry = defineHook({
  entry: `${ROOT}hooks/telemetry.ts`,
  on: { Stop: { timeout: 20 } },
  node: ["--use-env-proxy"],
  run: () => Effect.succeed({}),
});

/** @hime5 agent-effect-plugins.test.plugin.guard-command */
const guardCommand = {
  type: "command",
  command: "node",
  args: ["--process-timeout=9000ms", `${PLUGIN_ROOT}/hooks/guard.ts`],
  timeout: 10,
};

const contentsOf = (
  files: readonly PluginFile[],
): Effect.Effect<readonly unknown[], Schema.SchemaError> =>
  Effect.forEach(files, ({ text }) => decodeJson(text), { concurrency: 1 });

/** @hime5 agent-effect-plugins.test.plugin.writes-both-files */
const writesBothFiles = Effect.gen(function* writesBothFiles() {
  const plugin = definePlugin({
    entry: `${ROOT}plugin.ts`,
    hooks: [guard, telemetry],
    manifest: { license: "MIT" },
  });
  const files = yield* pluginFiles(plugin, { name: "guard", description: "Guards" });
  const [manifest, hooks] = yield* contentsOf(files);

  expect(
    pipe(
      files,
      Arr.map(({ path }) => path),
    ),
  ).toStrictEqual([".claude-plugin/plugin.json", "hooks/hooks.json", "plugin.json", "hooks.json"]);
  expect(manifest).toStrictEqual({ name: "guard", description: "Guards", license: "MIT" });
  expect(hooks).toStrictEqual({
    hooks: {
      PreToolUse: [{ matcher: String.raw`^(\x42ash|\x6dcp__x__a\.b)$`, hooks: [guardCommand] }],
      PostToolUse: [{ matcher: "^Read$", hooks: [guardCommand] }],
      Stop: [
        {
          hooks: [
            {
              type: "command",
              command: "node",
              args: [
                "--use-env-proxy",
                "--process-timeout=18000ms",
                `${PLUGIN_ROOT}/hooks/telemetry.ts`,
              ],
              timeout: 20,
            },
          ],
        },
      ],
    },
  });
});

/** @hime5 agent-effect-plugins.test.plugin.names-another-hooks-file */
const namesAnotherHooksFile = Effect.gen(function* namesAnotherHooksFile() {
  const plugin = definePlugin({
    entry: `${ROOT}plugin.ts`,
    hooks: [telemetry],
    hooksFile: "related/hooks.json",
  });
  const files = yield* pluginFiles(plugin, { name: "guard" });
  const [manifest] = yield* contentsOf(files);

  expect(manifest).toStrictEqual({ name: "guard", hooks: "./related/hooks.json" });
  expect(
    pipe(
      files,
      Arr.map(({ path }) => path),
    ),
  ).toContain("related/hooks.json");
});

/** @hime5 agent-effect-plugins.test.plugin.writes-only-the-manifest-without-hooks */
const writesOnlyTheManifestWithoutHooks = Effect.gen(function* writesOnlyTheManifest() {
  const files = yield* pluginFiles(definePlugin({ entry: `${ROOT}plugin.ts` }), { name: "guard" });

  expect(
    pipe(
      files,
      Arr.map(({ path }) => path),
    ),
  ).toStrictEqual([".claude-plugin/plugin.json", "plugin.json"]);
});

/** @hime5 agent-effect-plugins.test.plugin.writes-the-version-it-is-given */
const writesTheVersionItIsGiven = Effect.gen(function* writesTheVersionItIsGiven() {
  const files = yield* pluginFiles(definePlugin({ entry: `${ROOT}plugin.ts` }), {
    name: "guard",
    version: "1.2.0",
  });
  const [claude, portable] = yield* contentsOf(files);

  expect(claude).toStrictEqual({ name: "guard", version: "1.2.0" });
  expect(portable).toStrictEqual({
    $schema: "https://agent-plugins.org/schemas/1.1.0/plugin.schema.json",
    name: "guard",
    version: "1.2.0",
  });
});

/** @hime5 agent-effect-plugins.test.plugin.writes-antigravitys-own-format-on-request */
const writesAntigravitysOwnFormatOnRequest = Effect.gen(function* writesAntigravitysOwnFormat() {
  const plugin = definePlugin({
    entry: `${ROOT}plugin.ts`,
    hooks: [telemetry],
    rootHooks: "antigravity",
  });
  const files = yield* pluginFiles(plugin, { name: "guard" });
  const [antigravity, rootHooks, portable] = yield* contentsOf(Arr.drop(files, JSON_FILES));

  expect(
    pipe(
      files,
      Arr.map(({ path }) => path),
    ),
  ).toStrictEqual([
    ".claude-plugin/plugin.json",
    "hooks/hooks.json",
    ".antigravity-plugin/plugin.json",
    "hooks.json",
    "plugin.json",
  ]);
  expect(antigravity).toMatchObject({ name: "guard" });
  expect(rootHooks).toHaveProperty("hooks/telemetry");
  expect(portable).toStrictEqual({
    $schema: "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
    name: "guard",
  });
});

/** @hime5 agent-effect-plugins.test.plugin.refuses-a-hook-outside-the-plugin */
const refusesAHookOutsideThePlugin = Effect.gen(function* refusesAHookOutside() {
  const plugin = definePlugin({ entry: "file:///repo/plugins/other/plugin.ts", hooks: [guard] });
  const exit = yield* Effect.exit(pluginFiles(plugin, { name: "other" }));

  expect(Exit.isFailure(exit)).toBe(true);
});

/** @hime5 agent-effect-plugins.test.plugin.reads-a-loaded-module */
const readsALoadedModule = Effect.gen(function* readsALoadedModule() {
  const plugin = definePlugin({ entry: `${ROOT}plugin.ts`, hooks: [telemetry] });
  const fromModule = yield* moduleFiles({ plugin, other: 1 }, { name: "guard" });
  const fromPlugin = yield* pluginFiles(plugin, { name: "guard" });

  expect(fromModule).toStrictEqual(fromPlugin);
});

/** @hime5 agent-effect-plugins.test.plugin.session-start */
const sessionStart = defineHook({
  entry: `${ROOT}hooks/session-start.ts`,
  on: { SessionStart: {} },
  node: ["--use-env-proxy"],
  run: () => Effect.succeed({}),
});

/** @hime5 agent-effect-plugins.test.plugin.launcher */
const LAUNCHER: Launcher = { script: "hooks/start.sh", sessionStartTimeout: 120 };

/** @hime5 agent-effect-plugins.test.plugin.launcher-path */
const LAUNCHER_PATH = `${PLUGIN_ROOT}/${LAUNCHER.script}`;

/** @hime5 agent-effect-plugins.test.plugin.launched-guard */
const launchedGuard = {
  type: "command",
  command: "sh",
  args: [LAUNCHER_PATH, "guard.ts", "--within=9000"],
  timeout: 10,
};

/** @hime5 agent-effect-plugins.test.plugin.starts-the-session-hook-through-the-launcher */
const startsTheSessionHookThroughTheLauncher = Effect.gen(function* startsThroughLauncher() {
  const plugin = definePlugin({
    entry: `${ROOT}plugin.ts`,
    hooks: [sessionStart],
    launcher: LAUNCHER,
  });
  const files = yield* pluginFiles(plugin, { name: "guard" });
  const [, hooks] = yield* contentsOf(Arr.take(files, JSON_FILES));

  expect(hooks).toStrictEqual({
    hooks: {
      SessionStart: [
        {
          hooks: [
            {
              type: "command",
              command: "sh",
              args: [LAUNCHER_PATH, "session-start.ts", "--use-env-proxy"],
            },
          ],
        },
      ],
    },
  });
});

/** @hime5 agent-effect-plugins.test.plugin.runs-the-launcher-alone-without-a-session-hook */
const runsTheLauncherAloneWithoutASessionHook = Effect.gen(function* runsTheLauncherAlone() {
  const plugin = definePlugin({
    entry: `${ROOT}plugin.ts`,
    hooks: [guard],
    launcher: LAUNCHER,
  });
  const files = yield* pluginFiles(plugin, { name: "guard" });
  const [, hooks] = yield* contentsOf(Arr.take(files, JSON_FILES));

  expect(hooks).toStrictEqual({
    hooks: {
      SessionStart: [{ hooks: [{ type: "command", command: "sh", args: [LAUNCHER_PATH] }] }],
      PreToolUse: [{ matcher: String.raw`^(\x42ash|\x6dcp__x__a\.b)$`, hooks: [launchedGuard] }],
      PostToolUse: [{ matcher: "^Read$", hooks: [launchedGuard] }],
    },
  });
});

/** @hime5 agent-effect-plugins.test.plugin.must-run */
const mustRun = defineHook({
  entry: `${ROOT}hooks/must-run.ts`,
  on: { SessionStart: {}, PreToolUse: { tools: ["Bash"] } },
  timeout: 10,
  onFailure: "block",
  run: () => Effect.succeed({}),
});

/** @hime5 agent-effect-plugins.test.plugin.stops-what-a-failed-hook-guards */
const stopsWhatAFailedHookGuards = Effect.gen(function* stopsWhatAFailedHookGuards() {
  const plugin = definePlugin({
    entry: `${ROOT}plugin.ts`,
    hooks: [mustRun],
    launcher: LAUNCHER,
  });
  const files = yield* pluginFiles(plugin, { name: "guard" });
  const [, hooks] = yield* contentsOf(Arr.take(files, JSON_FILES));

  expect(hooks).toStrictEqual({
    hooks: {
      SessionStart: [
        {
          hooks: [
            {
              type: "command",
              command: "sh",
              args: [LAUNCHER_PATH, "must-run.ts", "--process-timeout=9000ms"],
              timeout: 120,
            },
          ],
        },
      ],
      PreToolUse: [
        {
          matcher: "Bash",
          hooks: [
            {
              type: "command",
              command: "sh",
              args: [LAUNCHER_PATH, "must-run.ts", "--must-run", "--within=9000"],
              timeout: 10,
              onFailure: "block",
            },
          ],
        },
      ],
    },
  });
});

/** @hime5 agent-effect-plugins.test.plugin.added-files */
const ADDED_FILES: readonly PluginFile[] = [
  { path: "hooks/start.sh", text: "#!/bin/sh\n" },
  { path: "hooks/patches/effect-4.2.1.patch", text: "--- a/index.js\n" },
];

/** @hime5 agent-effect-plugins.test.plugin.adds-the-files-it-is-given */
const addsTheFilesItIsGiven = Effect.gen(function* addsTheFilesItIsGiven() {
  const plugin = definePlugin({ entry: `${ROOT}plugin.ts`, files: ADDED_FILES });
  const files = yield* pluginFiles(plugin, { name: "guard" });

  expect(Arr.takeRight(files, ADDED_FILES.length)).toStrictEqual(ADDED_FILES);
});

/** @hime5 agent-effect-plugins.test.plugin.refuses-a-launcher-outside-hooks */
const refusesALauncherOutsideHooks = Effect.gen(function* refusesALauncherOutsideHooks() {
  const launcher = { script: "bin/start.sh", sessionStartTimeout: 120 };
  const loaded = { plugin: { entry: `${ROOT}plugin.ts`, launcher } };
  const exit = yield* Effect.exit(moduleFiles(loaded, { name: "guard" }));

  expect(String(exit)).toContain("hooks/");
});

/** @hime5 agent-effect-plugins.test.plugin.refuses-a-name-agent-plugins-rejects */
const refusesANameAgentPluginsRejects = Effect.gen(function* refusesAName() {
  const plugin = definePlugin({ entry: `${ROOT}plugin.ts` });
  const exit = yield* Effect.exit(pluginFiles(plugin, { name: "Guard_Plugin" }));

  expect(String(exit)).toContain("clients of Agent Plugins reject");
});

/** @hime5 agent-effect-plugins.test.plugin.refuses-an-unreadable-matcher */
const refusesAnUnreadableMatcher = Effect.gen(function* refusesAnUnreadableMatcher() {
  const unreadable = { entry: guard.entry, on: { PreToolUse: { matcher: "mcp__x__(a" } } };
  const loaded = { plugin: { entry: `${ROOT}plugin.ts`, hooks: [unreadable] } };
  const exit = yield* Effect.exit(moduleFiles(loaded, { name: "guard" }));

  expect(String(exit)).toContain("a valid regular expression");
});

/** @hime5 agent-effect-plugins.test.plugin.refuses-a-module-without-a-plugin */
const refusesAModuleWithoutAPlugin = Effect.gen(function* refusesAModuleWithoutAPlugin() {
  const exit = yield* Effect.exit(moduleFiles({ other: {} }, { name: "guard" }));

  expect(Exit.isFailure(exit)).toBe(true);
});

describe("moduleFiles", () => {
  it.effect("writes the files of the module's plugin export", () => readsALoadedModule);

  it.effect("refuses a module without a plugin", () => refusesAModuleWithoutAPlugin);

  it.effect("refuses a matcher that Claude Code cannot read", () => refusesAnUnreadableMatcher);
});

describe("launcher", () => {
  it.effect(
    "starts the session hook through the launcher",
    () => startsTheSessionHookThroughTheLauncher,
  );

  it.effect(
    "starts every hook through the launcher and runs it alone when no hook starts the session",
    () => runsTheLauncherAloneWithoutASessionHook,
  );

  it.effect(
    "stops what a hook guards when it cannot start, and leaves the launcher time at the session start",
    () => stopsWhatAFailedHookGuards,
  );

  it.effect("refuses a launcher outside hooks/", () => refusesALauncherOutsideHooks);
});

describe("pluginFiles", () => {
  it.effect("writes plugin.json and the command hooks of each event", () => writesBothFiles);

  it.effect(
    "names a hooks file other than the default in plugin.json",
    () => namesAnotherHooksFile,
  );

  it.effect(
    "writes only plugin.json for a plugin without hooks",
    () => writesOnlyTheManifestWithoutHooks,
  );

  it.effect(
    "writes Antigravity's own format when the plugin asks for it",
    () => writesAntigravitysOwnFormatOnRequest,
  );

  it.effect("adds the files it is given after the generated ones", () => addsTheFilesItIsGiven);

  it.effect(
    "refuses a name that clients of Agent Plugins reject",
    () => refusesANameAgentPluginsRejects,
  );

  it.effect("refuses a hook outside the plugin", () => refusesAHookOutsideThePlugin);

  it.effect("writes the version it is given into every manifest", () => writesTheVersionItIsGiven);
});
