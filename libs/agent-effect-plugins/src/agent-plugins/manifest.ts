import { Schema } from "effect";

/** @hime5 agent-effect-plugins.agent-plugins-manifest.schema-url */
export const MANIFEST_SCHEMA_URL = {
  withoutHooks: "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  withHooks: "https://agent-plugins.org/schemas/1.1.0/plugin.schema.json",
} as const;

/** @hime5 agent-effect-plugins.agent-plugins-manifest.max-name-length */
const MAX_NAME_LENGTH = 64;

/** @hime5 agent-effect-plugins.agent-plugins-manifest.name-pattern */
const NAME_PATTERN = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/u;

/** @hime5 agent-effect-plugins.agent-plugins-manifest.name */
const Name = Schema.String.pipe(
  Schema.check(
    Schema.isMaxLength(MAX_NAME_LENGTH),
    Schema.isPattern(NAME_PATTERN, {
      expected:
        "lowercase letters and digits joined by single hyphens or periods, because clients of Agent Plugins reject a plugin with any other name",
    }),
  ),
);

/** @hime5 agent-effect-plugins.agent-plugins-manifest.optional-string */
const OptionalString = Schema.optionalKey(Schema.String);

/** @hime5 agent-effect-plugins.agent-plugins-manifest.author */
const Author = Schema.Struct({ name: OptionalString, email: OptionalString, url: OptionalString });

/** @hime5 agent-effect-plugins.agent-plugins-manifest.manifest-schema */
export const AgentPluginsManifestSchema = Schema.Struct({
  $schema: Schema.Literals([MANIFEST_SCHEMA_URL.withoutHooks, MANIFEST_SCHEMA_URL.withHooks]),
  name: Name,
  description: OptionalString,
  version: OptionalString,
  author: Author.pipe(Schema.optionalKey),
  homepage: OptionalString,
  repository: OptionalString,
  license: OptionalString,
  keywords: Schema.String.pipe(Schema.Array, Schema.optionalKey),
});

export type AgentPluginsManifest = typeof AgentPluginsManifestSchema.Type;
