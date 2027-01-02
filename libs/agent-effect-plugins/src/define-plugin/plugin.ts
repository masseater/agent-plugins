import { Effect, Schema } from "effect";

import type { AnyHook } from "#/claude/index.ts";

import { agentPluginsFiles, agentPluginsManifestFile } from "./agent-plugins-files.ts";
import { antigravityFiles } from "./antigravity-files.ts";
import { claudeFiles } from "./claude-files.ts";
import { PluginModuleSchema, ROOT_HOOKS } from "./definition.ts";
import type { PluginData, RootHooks } from "./definition.ts";
import type { Launcher } from "./launcher.ts";
import type { ManifestFields } from "./manifest.ts";
import type { PackageFields, PluginFile } from "./plugin-file.ts";

/** @hime5 agent-effect-plugins.plugin.plugin-definition */
export type PluginDefinition = Readonly<{
  entry: string;
  hooks?: readonly AnyHook[];
  hooksFile?: string;
  modules?: readonly string[];
  launcher?: Launcher;
  files?: readonly PluginFile[];
  rootHooks?: RootHooks;
  manifest?: ManifestFields;
}>;

export const definePlugin = (plugin: PluginDefinition): PluginDefinition => plugin;

const rootFiles = Effect.fn(function* rootFiles(plugin: PluginData, fields: PackageFields) {
  if (plugin.rootHooks !== ROOT_HOOKS.antigravity) {
    return yield* agentPluginsFiles(plugin, fields);
  }
  const antigravity = yield* antigravityFiles(plugin, fields);
  const manifest = yield* agentPluginsManifestFile(plugin, fields, "withoutHooks");
  return [...antigravity, manifest];
});

export const pluginFiles = Effect.fn(function* pluginFiles(
  plugin: PluginData,
  fields: PackageFields,
) {
  const claude = yield* claudeFiles(plugin, fields);
  const root = yield* rootFiles(plugin, fields);
  return [...claude, ...root, ...(plugin.files ?? [])];
});

const decodeModule = Schema.decodeUnknownEffect(PluginModuleSchema);

export const moduleFiles = Effect.fn(function* moduleFiles(loaded: unknown, fields: PackageFields) {
  const plugin = yield* decodeModule(loaded);
  return yield* pluginFiles(plugin.plugin, fields);
});
