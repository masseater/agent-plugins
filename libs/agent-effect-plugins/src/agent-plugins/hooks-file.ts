import { Schema } from "effect";

import { FLAT_EVENT, TOOL_EVENTS } from "#/antigravity/index.ts";

/** @hime5 agent-effect-plugins.agent-plugins-hooks-file.schema-url */
export const HOOKS_SCHEMA_URL = "https://agent-plugins.org/schemas/1.1.0/hooks.schema.json";

/** @hime5 agent-effect-plugins.agent-plugins-hooks-file.events */
export const PORTABLE_EVENTS = [
  FLAT_EVENT.SessionStart,
  "UserPromptSubmit",
  ...TOOL_EVENTS,
  FLAT_EVENT.Stop,
] as const;

export type PortableEvent = (typeof PORTABLE_EVENTS)[number];

/** @hime5 agent-effect-plugins.agent-plugins-hooks-file.handler */
const PortableHandlerSchema = Schema.Struct({
  command: Schema.String,
  args: Schema.String.pipe(Schema.Array, Schema.optionalKey),
});

export type PortableHandler = typeof PortableHandlerSchema.Type;

/** @hime5 agent-effect-plugins.agent-plugins-hooks-file.hooks-file-schema */
export const PortableHooksFileSchema = Schema.Struct({
  $schema: Schema.Literal(HOOKS_SCHEMA_URL),
  hooks: Schema.Record(Schema.String, Schema.NonEmptyArray(PortableHandlerSchema)),
});
