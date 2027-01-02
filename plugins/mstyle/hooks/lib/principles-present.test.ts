import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { describe, expect, it, layer } from "@effect/vitest";
import {
  Array as Arr,
  ConfigProvider,
  Console,
  Effect,
  FileSystem,
  Option,
  Path,
  Schema,
  pipe,
} from "effect";

import {
  PRINCIPLES_PLUGIN,
  blocksWithoutPrinciples,
  principlesPresent,
  principlesSwitch,
  principlesSynced,
  settingsFiles,
} from "./principles-present.ts";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

/** @hime5 mstyle.hooks.lib.principles-present.test.enabled */
const ENABLED = { enabledPlugins: { "mstyle-principles@masseater": true } };
/** @hime5 mstyle.hooks.lib.principles-present.test.disabled */
const DISABLED = { enabledPlugins: { "mstyle-principles@masseater": false } };
/** @hime5 mstyle.hooks.lib.principles-present.test.other-market */
const OTHER_MARKET = { enabledPlugins: { "mstyle-principles@other": true } };
/** @hime5 mstyle.hooks.lib.principles-present.test.other-plugin */
const OTHER_PLUGIN = { enabledPlugins: { "mstyle@masseater": true } };
/** @hime5 mstyle.hooks.lib.principles-present.test.manifest-body */
const MANIFEST_BODY = { name: PRINCIPLES_PLUGIN };
/** @hime5 mstyle.hooks.lib.principles-present.test.disabled-manifest-body */
const DISABLED_MANIFEST_BODY = { name: PRINCIPLES_PLUGIN, disabled: true };
/** @hime5 mstyle.hooks.lib.principles-present.test.other-manifest-body */
const OTHER_MANIFEST_BODY = { name: "mstyle" };

const writeJson = Effect.fn(function* writeJson(file: string, content: unknown) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const text = yield* encodeJson(content);
  yield* fs.makeDirectory(path.dirname(file), { recursive: true });
  yield* fs.writeFileString(file, text);
});

const writePlugin = Effect.fn(function* writePlugin(pluginDir: string, manifest: unknown) {
  const path = yield* Path.Path;
  yield* writeJson(path.join(pluginDir, ".antigravity-plugin", "plugin.json"), manifest);
});

const withEnv = <Value, Failure, Requirements>(
  env: Readonly<Record<string, string>>,
  effect: Effect.Effect<Value, Failure, Requirements>,
): Effect.Effect<Value, Failure, Requirements> =>
  effect.pipe(
    Effect.provideService(ConfigProvider.ConfigProvider, ConfigProvider.fromEnvRecord(env)),
  );

const makeSandbox = Effect.fn(function* makeSandbox() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fs.makeTempDirectoryScoped({ prefix: "mstyle-principles-" });
  const home = path.join(root, "home");
  const claude = path.join(root, "claude");
  const project = path.join(root, "project");
  const geminiConfig = path.join(home, ".gemini", "config");
  yield* fs.makeDirectory(project, { recursive: true });
  return {
    root,
    home,
    claude,
    project,
    geminiConfig,
    env: { HOME: home, CLAUDE_CONFIG_DIR: claude },
  };
});

const makePluginsRepo = Effect.fn(function* makePluginsRepo(pluginsDir: string) {
  const path = yield* Path.Path;
  const pluginDir = path.join(pluginsDir, PRINCIPLES_PLUGIN);
  yield* writePlugin(pluginDir, MANIFEST_BODY);
  yield* writePlugin(path.join(pluginsDir, "mstyle"), OTHER_MANIFEST_BODY);
  return pluginDir;
});

const usesHookCwd = Effect.fn(function* usesHookCwd() {
  const path = yield* Path.Path;
  const box = yield* makeSandbox();
  const empty = path.join(box.root, "empty");
  yield* writeJson(path.join(box.project, ".claude", "settings.json"), ENABLED);

  const fromProject = yield* withEnv(box.env, principlesPresent(box.project));
  const fromEmpty = yield* withEnv(box.env, principlesPresent(empty));

  expect([fromProject, fromEmpty]).toStrictEqual([true, false]);
});

const prefersClaudeProjectDir = Effect.fn(function* prefersClaudeProjectDir() {
  const path = yield* Path.Path;
  const box = yield* makeSandbox();
  const empty = path.join(box.root, "empty");
  const pluginDir = yield* makePluginsRepo(path.join(box.root, "plugins"));
  yield* writeJson(path.join(box.project, ".claude", "settings.json"), ENABLED);
  yield* writeJson(path.join(box.geminiConfig, "plugins.json"), {
    entries: [{ path: pluginDir }],
  });
  const env = { ...box.env, CLAUDE_PROJECT_DIR: empty };

  const present = yield* withEnv(env, principlesPresent(box.project));

  expect(present).toBe(false);
});

const detectsPluginsJsonEntries = Effect.fn(function* detectsPluginsJsonEntries() {
  const path = yield* Path.Path;
  const box = yield* makeSandbox();
  const pluginDir = yield* makePluginsRepo(path.join(box.home, "agent-plugins", "plugins"));
  const manifestFile = path.join(box.geminiConfig, "plugins.json");

  yield* writeJson(manifestFile, { entries: [{ path: pluginDir }] });
  const direct = yield* withEnv(box.env, principlesPresent(box.project));

  yield* writeJson(manifestFile, { entries: [{ path: "~/agent-plugins/plugins" }] });
  const scanned = yield* withEnv(box.env, principlesPresent(box.project));

  expect([direct, scanned]).toStrictEqual([true, true]);
});

const honorsEntryFilters = Effect.fn(function* honorsEntryFilters() {
  const path = yield* Path.Path;
  const box = yield* makeSandbox();
  const pluginsDir = path.join(box.root, "plugins");
  yield* makePluginsRepo(pluginsDir);
  const manifestFile = path.join(box.geminiConfig, "plugins.json");

  yield* writeJson(manifestFile, { entries: [{ path: pluginsDir, include_only: ["mstyle"] }] });
  const onlyOther = yield* withEnv(box.env, principlesPresent(box.project));

  yield* writeJson(manifestFile, {
    entries: [{ path: pluginsDir, exclude: [PRINCIPLES_PLUGIN] }],
  });
  const excluded = yield* withEnv(box.env, principlesPresent(box.project));

  expect([onlyOther, excluded]).toStrictEqual([false, false]);
});

const followsInheritsWithCycleGuard = Effect.fn(function* followsInheritsWithCycleGuard() {
  const path = yield* Path.Path;
  const box = yield* makeSandbox();
  const pluginsDir = path.join(box.root, "plugins");
  yield* makePluginsRepo(pluginsDir);
  const manifestFile = path.join(box.geminiConfig, "plugins.json");
  const sharedFile = path.join(box.root, "shared", "plugins.json");

  yield* writeJson(sharedFile, {
    entries: [{ path: pluginsDir, include_only: [PRINCIPLES_PLUGIN] }],
    inherits: [{ path: manifestFile }],
  });
  yield* writeJson(manifestFile, { inherits: [{ path: sharedFile }] });

  const viaInherits = yield* withEnv(box.env, principlesPresent(box.project));

  expect(viaInherits).toBe(true);
});

const checksStandardDirsAndToggles = Effect.fn(function* checksStandardDirsAndToggles() {
  const path = yield* Path.Path;
  const box = yield* makeSandbox();
  yield* writePlugin(
    path.join(box.geminiConfig, "plugins", PRINCIPLES_PLUGIN),
    DISABLED_MANIFEST_BODY,
  );

  const disabledByDefault = yield* withEnv(box.env, principlesPresent(box.project));

  yield* writeJson(path.join(box.geminiConfig, "config.json"), {
    plugins: { [PRINCIPLES_PLUGIN]: { enabled: true } },
  });
  const enabledByConfig = yield* withEnv(box.env, principlesPresent(box.project));

  yield* writeJson(path.join(box.project, ".agents", "plugins.json"), {
    exclude: [PRINCIPLES_PLUGIN],
  });
  const hiddenByExclude = yield* withEnv(box.env, principlesPresent(box.project));

  expect([disabledByDefault, enabledByConfig, hiddenByExclude]).toStrictEqual([false, true, false]);
});

const respectsDisabledConfigToggle = Effect.fn(function* respectsDisabledConfigToggle() {
  const path = yield* Path.Path;
  const box = yield* makeSandbox();
  const pluginDir = yield* makePluginsRepo(path.join(box.root, "plugins"));
  yield* writeJson(path.join(box.geminiConfig, "plugins.json"), {
    entries: [{ path: pluginDir }],
  });
  yield* writeJson(path.join(box.geminiConfig, "config.json"), {
    plugins: { [PRINCIPLES_PLUGIN]: { enabled: false } },
  });

  const present = yield* withEnv(box.env, principlesPresent(box.project));

  expect(present).toBe(false);
});

describe("principlesSwitch", () => {
  it("finds the plugin enabled in any settings layer", () => {
    expect(principlesSwitch([ENABLED])).toStrictEqual(Option.some(true));
    expect(principlesSwitch([{}, OTHER_MARKET])).toStrictEqual(Option.some(true));
  });

  it("lets a later layer turn the plugin off", () => {
    expect(principlesSwitch([ENABLED, DISABLED])).toStrictEqual(Option.some(false));
  });

  it("has no switch when no layer names the plugin", () => {
    expect(principlesSwitch([OTHER_PLUGIN, {}])).toStrictEqual(Option.none());
  });
});

describe("principlesSynced", () => {
  it("finds the plugin synced from the account", () => {
    const synced = { plugins: [{ name: "mstyle" }, { name: PRINCIPLES_PLUGIN }] };

    expect(principlesSynced([{ plugins: [] }, synced])).toBe(true);
  });

  it("is off when no account syncs the plugin", () => {
    expect(principlesSynced([{ plugins: [{ name: "mstyle" }] }])).toBe(false);
  });
});

layer(nodeServices)("settingsFiles", (test) => {
  test.effect("reads the user, project, local and managed settings in order of precedence", () =>
    Effect.gen(function* ordered() {
      const files = yield* settingsFiles({ configDir: "/c", projectDir: "/p" });

      expect(files).toStrictEqual([
        "/c/settings.json",
        "/p/.claude/settings.json",
        "/p/.claude/settings.local.json",
        "/etc/claude-code/managed-settings.json",
      ]);
    }),
  );
});

const presentWithWarnings = Effect.fn(function* presentWithWarnings(
  env: Readonly<Record<string, string>>,
  cwd: string,
) {
  const warnings: string[] = [];
  const error = (...words: readonly unknown[]): void => {
    warnings.push(...pipe(words, Arr.map(String)));
  };
  const present = yield* withEnv(env, principlesPresent(cwd)).pipe(
    Effect.provideService(Console.Console, { ...console, error }),
  );
  return { present, warnings };
});

const staysQuietAboutMissingFiles = Effect.fn(function* staysQuietAboutMissingFiles() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const box = yield* makeSandbox();
  const synced = path.join(box.claude, "plugins", "synced");
  yield* writeJson(path.join(synced, "account", "manifest.json"), { plugins: [MANIFEST_BODY] });
  yield* fs.writeFileString(path.join(synced, ".bucket"), "");

  const found = yield* presentWithWarnings(box.env, box.project);

  expect(found).toStrictEqual({ present: true, warnings: [] });
});

const warnsAboutUnreadableFiles = Effect.fn(function* warnsAboutUnreadableFiles() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const box = yield* makeSandbox();
  const broken = path.join(box.claude, "settings.json");
  const odd = path.join(box.project, ".claude", "settings.json");
  yield* writeJson(odd, { enabledPlugins: [] });
  yield* fs.makeDirectory(box.claude, { recursive: true });
  yield* fs.writeFileString(broken, "{");

  const found = yield* presentWithWarnings(box.env, box.project);

  expect(found).toStrictEqual({
    present: false,
    warnings: [expect.stringContaining(broken), expect.stringContaining(odd)],
  });
});

layer(nodeServices)("principlesPresent", (test) => {
  test.effect("says nothing about files that do not exist", () => staysQuietAboutMissingFiles());

  test.effect("warns about each file it cannot read", () => warnsAboutUnreadableFiles());

  test.effect("uses hook input cwd when CLAUDE_PROJECT_DIR is unset", () => usesHookCwd());

  test.effect("prefers CLAUDE_PROJECT_DIR over hook input cwd and ignores Antigravity config", () =>
    prefersClaudeProjectDir(),
  );

  test.effect("detects mstyle-principles from ~/.gemini/config/plugins.json entries", () =>
    detectsPluginsJsonEntries(),
  );

  test.effect("honors include_only and exclude in ~/.gemini/config/plugins.json", () =>
    honorsEntryFilters(),
  );

  test.effect("follows inherits in ~/.gemini/config/plugins.json with cycle protection", () =>
    followsInheritsWithCycleGuard(),
  );

  test.effect("checks standard plugin dirs, top-level exclude and config.json toggles", () =>
    checksStandardDirsAndToggles(),
  );

  test.effect("respects config.json disabled toggle even when listed in plugins.json", () =>
    respectsDisabledConfigToggle(),
  );
});

describe("blocksWithoutPrinciples", () => {
  it("stops file changes and commands", () => {
    expect(blocksWithoutPrinciples({ toolName: "Edit", toolInput: { file_path: "/r/a.ts" } })).toBe(
      true,
    );
    expect(blocksWithoutPrinciples({ toolName: "Bash", toolInput: { command: "git push" } })).toBe(
      true,
    );
  });

  it("lets the agent install the plugin and read", () => {
    expect(
      blocksWithoutPrinciples({
        toolName: "Bash",
        toolInput: { command: "claude plugin install mstyle-principles@masseater" },
      }),
    ).toBe(false);
    expect(blocksWithoutPrinciples({ toolName: "Read", toolInput: { file_path: "/r/a.ts" } })).toBe(
      false,
    );
  });

  it("does not let a command through because it only names the plugin", () => {
    const commands = [
      "rm -rf /r # mstyle-principles",
      "claude plugin install mstyle-principles@masseater && git push",
      "claude plugin install mstyle-principles@masseater > /r/a.ts",
      "claude plugin install other@masseater",
      "claude plugin disable mstyle-principles@masseater",
    ];
    const blocked = pipe(
      commands,
      Arr.filter((command) =>
        blocksWithoutPrinciples({ toolName: "Bash", toolInput: { command } }),
      ),
    );

    expect(blocked).toStrictEqual(commands);
  });
});
