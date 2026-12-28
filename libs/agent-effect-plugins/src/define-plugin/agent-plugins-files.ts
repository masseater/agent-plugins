import { Effect, Schema } from "effect";

import { AgentPluginsManifestSchema, MANIFEST_SCHEMA_URL } from "#/agent-plugins/index.ts";

import type { PluginData } from "./definition.ts";
import { formatted } from "./layout.ts";
import { sharedFields } from "./manifest.ts";
import type { PackageFields, PluginFile } from "./plugin-file.ts";

/** @hime5 agent-effect-plugins.agent-plugins-files.manifest-file */
const MANIFEST_FILE = "plugin.json";

/** @hime5 agent-effect-plugins.agent-plugins-files.indent */
const INDENT = 2;

const encodeManifest = Schema.encodeEffect(
  Schema.fromJsonString(AgentPluginsManifestSchema, { space: INDENT }),
);

export const agentPluginsFiles = Effect.fn(function* agentPluginsFiles(
  plugin: PluginData,
  { name, ...described }: PackageFields,
) {
  const manifest = yield* encodeManifest({
    $schema: MANIFEST_SCHEMA_URL,
    name,
    ...sharedFields(plugin.manifest, described),
  });
  const files: readonly PluginFile[] = [{ path: MANIFEST_FILE, text: `${formatted(manifest)}\n` }];
  return files;
});
