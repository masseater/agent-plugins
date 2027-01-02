import { homedir } from "node:os";

import { launchesIn } from "@r_masseater/agent-effect-plugins-kit/shell";
import {
  Array as Arr,
  Config,
  Effect,
  FileSystem,
  Option,
  Path,
  Predicate,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";

import { antigravityPluginPresent, nonEmptyText, readJsonFile } from "./antigravity-plugins.ts";

/** @hime5 mstyle.hooks.lib.principles-present.principles-plugin */
export const PRINCIPLES_PLUGIN = "mstyle-principles";

/** @hime5 mstyle.hooks.lib.principles-present.install */
const INSTALL = `/plugin install ${PRINCIPLES_PLUGIN}@masseater`;

/** @hime5 mstyle.hooks.lib.principles-present.missing */
export const MISSING = `${PRINCIPLES_PLUGIN} プラグインが有効になっていない。原則なしで作業してはならない。作業を始めず、持ち主に「${INSTALL} で ${PRINCIPLES_PLUGIN} を入れて有効にしてほしい」と伝えて止まること。ファイルの変更とコマンドは、${PRINCIPLES_PLUGIN} を入れるもの以外すべて止める。`;

/** @hime5 mstyle.hooks.lib.principles-present.prefix */
const PREFIX = `${PRINCIPLES_PLUGIN}@`;
/** @hime5 mstyle.hooks.lib.principles-present.managed-settings */
const MANAGED_SETTINGS = "/etc/claude-code/managed-settings.json";
/** @hime5 mstyle.hooks.lib.principles-present.claude-dir */
const CLAUDE_DIR = ".claude";
/** @hime5 mstyle.hooks.lib.principles-present.gemini-dir */
const GEMINI_DIR = ".gemini";
/** @hime5 mstyle.hooks.lib.principles-present.config-segment */
const CONFIG_SEGMENT = "config";
/** @hime5 mstyle.hooks.lib.principles-present.plugins-dir */
const PLUGINS_DIR = "plugins";

/** @hime5 mstyle.hooks.lib.principles-present.settings-layer */
const SettingsLayer = Schema.Struct({
  enabledPlugins: Schema.Record(Schema.String, Schema.Unknown),
});

const decodeLayer = Schema.decodeUnknownOption(SettingsLayer);

const switchesIn = (layer: unknown): readonly boolean[] =>
  pipe(
    decodeLayer(layer),
    Option.map((settings) =>
      pipe(
        Rec.toEntries(settings.enabledPlugins),
        Arr.filter(([key]) => Str.startsWith(PREFIX)(key)),
        Arr.map(([, value]) => value),
        Arr.filter(Predicate.isBoolean),
      ),
    ),
    Option.getOrElse((): readonly boolean[] => []),
  );

export const principlesSwitch = (layers: readonly unknown[]): Option.Option<boolean> =>
  pipe(layers, Arr.flatMap(switchesIn), Arr.last);

/** @hime5 mstyle.hooks.lib.principles-present.synced-manifest */
const SyncedManifest = Schema.Struct({
  plugins: Schema.Array(Schema.Struct({ name: Schema.String })),
});

const decodeManifest = Schema.decodeUnknownOption(SyncedManifest);

const syncedNames = (manifest: unknown): readonly string[] =>
  pipe(
    decodeManifest(manifest),
    Option.map(({ plugins }) =>
      pipe(
        plugins,
        Arr.map(({ name }) => name),
      ),
    ),
    Option.getOrElse((): readonly string[] => []),
  );

export const principlesSynced = (manifests: readonly unknown[]): boolean =>
  pipe(
    manifests,
    Arr.flatMap(syncedNames),
    Arr.some((name) => name === PRINCIPLES_PLUGIN),
  );

/** @hime5 mstyle.hooks.lib.principles-present.settings-dirs */
export interface SettingsDirs {
  readonly configDir: string;
  readonly projectDir: string;
}

const envString = (name: string): Config.Config<Option.Option<string>> =>
  Config.option(Config.String(name)).pipe(Config.map(nonEmptyText));

/** @internal */
export const settingsFiles = Effect.fn(function* settingsFiles(dirs: SettingsDirs) {
  const path = yield* Path.Path;
  return [
    path.join(dirs.configDir, "settings.json"),
    path.join(dirs.projectDir, CLAUDE_DIR, "settings.json"),
    path.join(dirs.projectDir, CLAUDE_DIR, "settings.local.json"),
    MANAGED_SETTINGS,
  ];
});

const fallbackProjectDir = (cwd: string | undefined): string =>
  Option.fromUndefinedOr(cwd).pipe(
    nonEmptyText,
    Option.getOrElse(() => process.cwd()),
  );

const readHomeDir = Effect.fn(function* readHomeDir() {
  const envHome = yield* envString("HOME");
  return Option.getOrElse(envHome, () => homedir());
});

const resolvedDirs = Effect.fn(function* resolvedDirs(cwd?: string) {
  const path = yield* Path.Path;
  const homeDir = yield* readHomeDir();
  const claudeConfig = yield* envString("CLAUDE_CONFIG_DIR");
  const claudeProject = yield* envString("CLAUDE_PROJECT_DIR");
  const geminiHome = yield* envString("GEMINI_HOME");
  return {
    configDir: Option.getOrElse(claudeConfig, () => path.join(homeDir, CLAUDE_DIR)),
    projectDir: Option.getOrElse(claudeProject, () => fallbackProjectDir(cwd)),
    geminiConfigDir: path.join(
      Option.getOrElse(geminiHome, () => path.join(homeDir, GEMINI_DIR)),
      CONFIG_SEGMENT,
    ),
    homeDir,
    claudeProjectSet: Option.isSome(claudeProject),
  };
});

const readLayer = Effect.fn(function* readLayer(file: string) {
  const found = yield* readJsonFile(file);
  return Option.getOrElse(found, (): unknown => ({}));
});

const syncedManifests = Effect.fn(function* syncedManifests(configDir: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = path.join(configDir, PLUGINS_DIR, "synced");
  const accounts = yield* fs.readDirectory(root).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed((): readonly string[] => []),
  );
  const manifests = pipe(
    accounts,
    Arr.map((account) => path.join(root, account, "manifest.json")),
  );
  return yield* Effect.forEach(manifests, readLayer, { concurrency: 1 });
});

/** @internal */
export const principlesPresent = Effect.fn(function* principlesPresent(cwd?: string) {
  const dirs = yield* resolvedDirs(cwd);
  if (!dirs.claudeProjectSet) {
    const inAntigravity = yield* antigravityPluginPresent(PRINCIPLES_PLUGIN, {
      geminiConfigDir: dirs.geminiConfigDir,
      projectDir: dirs.projectDir,
      homeDir: dirs.homeDir,
    });
    if (inAntigravity) {
      return true;
    }
  }
  const files = yield* settingsFiles({ configDir: dirs.configDir, projectDir: dirs.projectDir });
  const layers = yield* Effect.forEach(files, readLayer, { concurrency: 1 });
  const manifests = yield* syncedManifests(dirs.configDir);
  return Option.getOrElse(principlesSwitch(layers), () => principlesSynced(manifests));
});

/** @hime5 mstyle.hooks.lib.principles-present.file-tools */
const FILE_TOOLS = new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]);

/** @hime5 mstyle.hooks.lib.principles-present.plugin-commands */
const PLUGIN_COMMANDS = new Set(["plugin", "plugins"]);
/** @hime5 mstyle.hooks.lib.principles-present.switching-on */
const SWITCHING_ON = new Set(["install", "i", "enable", "update"]);

const namesPrinciples = (word: string): boolean =>
  word === PRINCIPLES_PLUGIN || Str.startsWith(PREFIX)(word);

const turnsPrinciplesOn = ({
  program,
  args,
  written,
}: ReturnType<typeof launchesIn>[number]): boolean => {
  const [group = "", action = "", ...rest] = args;
  return (
    program === "claude" &&
    PLUGIN_COMMANDS.has(group) &&
    SWITCHING_ON.has(action) &&
    pipe(rest, Arr.some(namesPrinciples)) &&
    Arr.isReadonlyArrayEmpty(written)
  );
};

const onlyTurnsPrinciplesOn = (command: string): boolean =>
  pipe(
    Option.liftPredicate(launchesIn(command), Arr.isReadonlyArrayNonEmpty),
    Option.exists(Arr.every(turnsPrinciplesOn)),
  );

export const blocksWithoutPrinciples = (call: {
  readonly toolName: string;
  readonly toolInput: Readonly<Record<string, unknown>>;
}): boolean => {
  if (FILE_TOOLS.has(call.toolName)) {
    return true;
  }
  const { command } = call.toolInput;
  return (
    call.toolName === "Bash" && !(Predicate.isString(command) && onlyTurnsPrinciplesOn(command))
  );
};
