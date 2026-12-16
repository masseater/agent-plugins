import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  Record as Rec,
  Schema,
  String as Str,
  pipe,
} from "effect";

/** @hime5 mstyle.hooks.lib.antigravity-plugins.plugins-dir */
const PLUGINS_DIR = "plugins";
/** @hime5 mstyle.hooks.lib.antigravity-plugins.plugins-manifest */
const PLUGINS_MANIFEST = "plugins.json";
/** @hime5 mstyle.hooks.lib.antigravity-plugins.gemini-config */
const GEMINI_CONFIG = "config.json";
/** @hime5 mstyle.hooks.lib.antigravity-plugins.agents-dir */
const AGENTS_DIR = ".agents";
/** @hime5 mstyle.hooks.lib.antigravity-plugins.tilde */
const TILDE = "~";
/** @hime5 mstyle.hooks.lib.antigravity-plugins.tilde-slash */
const TILDE_SLASH = "~/";
/** @hime5 mstyle.hooks.lib.antigravity-plugins.tilde-backslash */
const TILDE_BACKSLASH = "~\\";
/** @hime5 mstyle.hooks.lib.antigravity-plugins.tilde-prefix-length */
const TILDE_PREFIX_LENGTH = 2;
/** @hime5 mstyle.hooks.lib.antigravity-plugins.plugin-manifest-paths */
const PLUGIN_MANIFEST_PATHS: readonly (readonly string[])[] = [
  [".antigravity-plugin", "plugin.json"],
  [".gemini-plugin", "plugin.json"],
  ["plugin.json"],
];

/** @hime5 mstyle.hooks.lib.antigravity-plugins.string-list */
const StringList = Schema.Array(Schema.String);
/** @hime5 mstyle.hooks.lib.antigravity-plugins.optional-string-list */
const OptionalStringList = StringList.pipe(Schema.optionalKey);

/** @hime5 mstyle.hooks.lib.antigravity-plugins.plugin-entry */
const PluginEntry = Schema.Struct({
  path: Schema.String,
  include_only: OptionalStringList,
  exclude: OptionalStringList,
});

/** @hime5 mstyle.hooks.lib.antigravity-plugins.optional-entry-list */
const OptionalEntryList = Schema.Array(PluginEntry).pipe(Schema.optionalKey);

/** @hime5 mstyle.hooks.lib.antigravity-plugins.plugins-manifest-schema */
const PluginsManifest = Schema.Struct({
  entries: OptionalEntryList,
  inherits: OptionalEntryList,
  exclude: OptionalStringList,
});

/** @hime5 mstyle.hooks.lib.antigravity-plugins.antigravity-plugin-manifest */
const AntigravityPluginManifest = Schema.Struct({
  name: Schema.String.pipe(Schema.optionalKey),
  disabled: Schema.Boolean.pipe(Schema.optionalKey),
});

/** @hime5 mstyle.hooks.lib.antigravity-plugins.gemini-plugin-toggle */
const GeminiPluginToggle = Schema.Struct({
  enabled: Schema.Boolean.pipe(Schema.optionalKey),
});

/** @hime5 mstyle.hooks.lib.antigravity-plugins.gemini-plugins-record */
const GeminiPluginsRecord = Schema.Record(Schema.String, GeminiPluginToggle).pipe(
  Schema.optionalKey,
);

/** @hime5 mstyle.hooks.lib.antigravity-plugins.gemini-config-schema */
const GeminiConfigSchema = Schema.Struct({
  plugins: GeminiPluginsRecord,
});

type PluginEntryType = typeof PluginEntry.Type;
type PluginsManifestType = typeof PluginsManifest.Type;

const decodePluginsManifest = Schema.decodeUnknownOption(PluginsManifest);
const decodeAntigravityPlugin = Schema.decodeUnknownOption(AntigravityPluginManifest);
const decodeGeminiConfig = Schema.decodeUnknownOption(GeminiConfigSchema);
const decodeJson = Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Unknown));

/** @hime5 mstyle.hooks.lib.antigravity-plugins.antigravity-dirs */
export interface AntigravityDirs {
  readonly geminiConfigDir: string;
  readonly projectDir: string;
  readonly homeDir: string;
}

/** @hime5 mstyle.hooks.lib.antigravity-plugins.discovered-plugin */
interface DiscoveredPlugin {
  readonly name: string;
  readonly disabled: boolean;
}

/** @hime5 mstyle.hooks.lib.antigravity-plugins.manifest-source */
interface ManifestSource {
  readonly file: string;
  readonly baseDir: string;
}

/** @hime5 mstyle.hooks.lib.antigravity-plugins.loaded-manifest */
interface LoadedManifest {
  readonly baseDir: string;
  readonly manifest: PluginsManifestType;
  readonly allowed: boolean;
}

/** @hime5 mstyle.hooks.lib.antigravity-plugins.match-options */
interface MatchOptions {
  readonly pluginName: string;
  readonly entry: PluginEntryType;
  readonly allowDisabled: boolean;
}

/** @hime5 mstyle.hooks.lib.antigravity-plugins.entry-context */
interface EntryContext {
  readonly pluginName: string;
  readonly baseDir: string;
  readonly homeDir: string;
  readonly allowDisabled: boolean;
}

/** @hime5 mstyle.hooks.lib.antigravity-plugins.collect-state */
interface CollectState {
  readonly pluginName: string;
  readonly homeDir: string;
  readonly visited: ReadonlySet<string>;
  readonly allowed: boolean;
}

export const nonEmptyText = (value: Option.Option<string>): Option.Option<string> =>
  pipe(value, Option.map(Str.trim), Option.filter(Str.isNonEmpty));

/** @internal */
export const readJsonFile = Effect.fn("readJsonFile")(function* readJsonFile(file: string) {
  const fs = yield* FileSystem.FileSystem;
  return yield* fs.readFileString(file).pipe(Effect.flatMap(decodeJson), Effect.option);
});

const expandHome = (raw: string, homeDir: string, path: Path.Path): string => {
  if (raw === TILDE) {
    return homeDir;
  }
  if (Str.startsWith(TILDE_SLASH)(raw) || Str.startsWith(TILDE_BACKSLASH)(raw)) {
    return path.join(homeDir, Str.slice(TILDE_PREFIX_LENGTH)(raw));
  }
  return raw;
};

const resolveEntryPath = Effect.fn("resolveEntryPath")(function* resolveEntryPath(
  raw: string,
  baseDir: string,
  homeDir: string,
) {
  const path = yield* Path.Path;
  return path.resolve(baseDir, expandHome(raw, homeDir, path));
});

const manifestBaseDir = (file: string, path: Path.Path): string => {
  const dir = path.dirname(file);
  if (path.basename(dir) === AGENTS_DIR) {
    return path.dirname(dir);
  }
  return dir;
};

const inspectPluginDir = Effect.fn("inspectPluginDir")(function* inspectPluginDir(dir: string) {
  const path = yield* Path.Path;
  for (const segments of PLUGIN_MANIFEST_PATHS) {
    const raw = yield* readJsonFile(path.join(dir, ...segments));
    const parsed = pipe(raw, Option.flatMap(decodeAntigravityPlugin));
    if (Option.isSome(parsed)) {
      const name = Option.fromUndefinedOr(parsed.value.name).pipe(
        nonEmptyText,
        Option.getOrElse(() => path.basename(dir)),
      );
      return Option.some<DiscoveredPlugin>({
        name,
        disabled: parsed.value.disabled === true,
      });
    }
  }
  return Option.none<DiscoveredPlugin>();
});

const geminiUserToggle = Effect.fn("geminiUserToggle")(function* geminiUserToggle(
  geminiConfigDir: string,
  pluginName: string,
) {
  const path = yield* Path.Path;
  const raw = yield* readJsonFile(path.join(geminiConfigDir, GEMINI_CONFIG));
  return pipe(
    raw,
    Option.flatMap(decodeGeminiConfig),
    Option.flatMap((config) => Option.fromUndefinedOr(config.plugins)),
    Option.flatMap((plugins) => Rec.get(plugins, pluginName)),
    Option.flatMap((plugin) => Option.fromUndefinedOr(plugin.enabled)),
  );
});

const listHas = (items: Option.Option<readonly string[]>, target: string): boolean =>
  Option.exists(items, (list) => Arr.contains(list, target));

const entryAllowsItem = (item: string, pluginName: string, entry: PluginEntryType): boolean => {
  const excluded = Option.fromUndefinedOr(entry.exclude);
  if (listHas(excluded, item) || listHas(excluded, pluginName)) {
    return false;
  }
  return Option.match(Option.fromUndefinedOr(entry.include_only), {
    onNone: () => true,
    onSome: (list) => Arr.contains(list, item) || Arr.contains(list, pluginName),
  });
};

const inheritAllowsPlugin = (
  entry: PluginEntryType,
  pluginName: string,
  path: Path.Path,
): boolean => {
  if (listHas(Option.fromUndefinedOr(entry.exclude), pluginName)) {
    return false;
  }
  return Option.match(Option.fromUndefinedOr(entry.include_only), {
    onNone: () => true,
    onSome: (list) =>
      pipe(
        list,
        Arr.some((item) => item === pluginName || path.basename(item) === pluginName),
      ),
  });
};

const pluginMatches = (
  plugin: DiscoveredPlugin,
  pluginName: string,
  allowDisabled: boolean,
): boolean => plugin.name === pluginName && (!plugin.disabled || allowDisabled);

const dirMatchesPlugin = Effect.fn("dirMatchesPlugin")(function* dirMatchesPlugin(
  dir: string,
  item: string,
  options: MatchOptions,
) {
  const found = yield* inspectPluginDir(dir);
  return Option.exists(
    found,
    (plugin) =>
      pluginMatches(plugin, options.pluginName, options.allowDisabled) &&
      entryAllowsItem(item, plugin.name, options.entry),
  );
});

const folderHasPlugin = Effect.fn("folderHasPlugin")(function* folderHasPlugin(
  dir: string,
  pluginName: string,
  allowDisabled: boolean,
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const children = yield* fs
    .readDirectory(dir)
    .pipe(Effect.orElseSucceed((): readonly string[] => []));
  for (const child of children) {
    const found = yield* inspectPluginDir(path.join(dir, child));
    if (Option.exists(found, (plugin) => pluginMatches(plugin, pluginName, allowDisabled))) {
      return true;
    }
  }
  return false;
});

const includedItemsMatch = Effect.fn("includedItemsMatch")(function* includedItemsMatch(
  resolved: string,
  items: readonly string[],
  options: MatchOptions,
) {
  const path = yield* Path.Path;
  for (const item of items) {
    if (yield* dirMatchesPlugin(path.resolve(resolved, item), item, options)) {
      return true;
    }
  }
  return false;
});

const childDirsMatch = Effect.fn("childDirsMatch")(function* childDirsMatch(
  resolved: string,
  options: MatchOptions,
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const children = yield* fs
    .readDirectory(resolved)
    .pipe(Effect.orElseSucceed((): readonly string[] => []));
  for (const child of children) {
    if (yield* dirMatchesPlugin(path.join(resolved, child), child, options)) {
      return true;
    }
  }
  return false;
});

const entryHasPlugin = Effect.fn("entryHasPlugin")(function* entryHasPlugin(
  entry: PluginEntryType,
  context: EntryContext,
) {
  const path = yield* Path.Path;
  const resolved = yield* resolveEntryPath(entry.path, context.baseDir, context.homeDir);
  const direct = yield* inspectPluginDir(resolved);
  if (Option.isSome(direct)) {
    return (
      pluginMatches(direct.value, context.pluginName, context.allowDisabled) &&
      entryAllowsItem(path.basename(resolved), direct.value.name, entry)
    );
  }
  const options: MatchOptions = {
    pluginName: context.pluginName,
    entry,
    allowDisabled: context.allowDisabled,
  };
  return yield* Option.match(Option.fromUndefinedOr(entry.include_only), {
    onNone: () => childDirsMatch(resolved, options),
    onSome: (items) => includedItemsMatch(resolved, items, options),
  });
});

const readManifest = Effect.fn("readManifest")(function* readManifest(file: string) {
  const raw = yield* readJsonFile(file);
  return pipe(raw, Option.flatMap(decodePluginsManifest));
});

const collectManifest = (
  source: ManifestSource,
  state: CollectState,
): Effect.Effect<readonly LoadedManifest[], never, FileSystem.FileSystem | Path.Path> =>
  Effect.gen(function* collectOne() {
    const path = yield* Path.Path;
    const file = path.resolve(source.file);
    if (state.visited.has(file)) {
      return [];
    }
    const parsed = yield* readManifest(file);
    if (Option.isNone(parsed)) {
      return [];
    }
    const nextVisited = new Set(state.visited).add(file);
    const nested = yield* Effect.forEach(
      Option.fromUndefinedOr(parsed.value.inherits).pipe(Option.getOrElse(() => [])),
      (entry) =>
        Effect.gen(function* loadOne() {
          const nextFile = yield* resolveEntryPath(entry.path, source.baseDir, state.homeDir);
          return yield* collectManifest(
            { file: nextFile, baseDir: manifestBaseDir(nextFile, path) },
            {
              ...state,
              visited: nextVisited,
              allowed: state.allowed && inheritAllowsPlugin(entry, state.pluginName, path),
            },
          );
        }),
      { concurrency: 1 },
    );
    return [
      { baseDir: source.baseDir, manifest: parsed.value, allowed: state.allowed },
      ...Arr.flatten(nested),
    ];
  });

const standardFoldersHavePlugin = Effect.fn("standardFoldersHavePlugin")(
  function* standardFoldersHavePlugin(
    dirs: AntigravityDirs,
    pluginName: string,
    allowDisabled: boolean,
  ) {
    const path = yield* Path.Path;
    const folders = [
      path.join(dirs.geminiConfigDir, PLUGINS_DIR),
      path.join(dirs.projectDir, AGENTS_DIR, PLUGINS_DIR),
    ];
    for (const dir of folders) {
      if (yield* folderHasPlugin(dir, pluginName, allowDisabled)) {
        return true;
      }
    }
    return false;
  },
);

const anyManifestHasPlugin = Effect.fn("anyManifestHasPlugin")(function* anyManifestHasPlugin(
  manifests: readonly LoadedManifest[],
  context: Readonly<{
    readonly pluginName: string;
    readonly homeDir: string;
    readonly allowDisabled: boolean;
  }>,
) {
  const allowedManifests = pipe(
    manifests,
    Arr.filter((item) => item.allowed),
  );
  for (const { baseDir, manifest } of allowedManifests) {
    const entries = Option.getOrElse(Option.fromUndefinedOr(manifest.entries), () => []);
    for (const entry of entries) {
      if (yield* entryHasPlugin(entry, { ...context, baseDir })) {
        return true;
      }
    }
  }
  return false;
});

const collectAllManifests = Effect.fn("collectAllManifests")(function* collectAllManifests(
  dirs: AntigravityDirs,
  pluginName: string,
) {
  const path = yield* Path.Path;
  const sources: readonly ManifestSource[] = [
    { file: path.join(dirs.geminiConfigDir, PLUGINS_MANIFEST), baseDir: dirs.geminiConfigDir },
    { file: path.join(dirs.projectDir, AGENTS_DIR, PLUGINS_MANIFEST), baseDir: dirs.projectDir },
  ];
  const groups = yield* Effect.forEach(
    sources,
    (source) =>
      collectManifest(source, {
        pluginName,
        homeDir: dirs.homeDir,
        visited: new Set<string>(),
        allowed: true,
      }),
    { concurrency: 1 },
  );
  return Arr.flatten(groups);
});

const isGloballyExcluded = (manifests: readonly LoadedManifest[], pluginName: string): boolean =>
  pipe(
    manifests,
    Arr.some(({ manifest }) => listHas(Option.fromUndefinedOr(manifest.exclude), pluginName)),
  );

/** @internal */
export const antigravityPluginPresent = Effect.fn("antigravityPluginPresent")(
  function* antigravityPluginPresent(pluginName: string, dirs: AntigravityDirs) {
    const toggle = yield* geminiUserToggle(dirs.geminiConfigDir, pluginName);
    if (Option.exists(toggle, (enabled) => !enabled)) {
      return false;
    }
    const manifests = yield* collectAllManifests(dirs, pluginName);
    if (isGloballyExcluded(manifests, pluginName)) {
      return false;
    }
    const allowDisabled = Option.exists(toggle, (enabled) => enabled);
    if (yield* standardFoldersHavePlugin(dirs, pluginName, allowDisabled)) {
      return true;
    }
    return yield* anyManifestHasPlugin(manifests, {
      pluginName,
      homeDir: dirs.homeDir,
      allowDisabled,
    });
  },
);
