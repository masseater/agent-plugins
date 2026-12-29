import type { Option } from "effect";
import { Predicate, Schema } from "effect";

import { PORTABLE_EVENTS } from "./hooks-file.ts";

/** @hime5 agent-effect-plugins.agent-plugins-inputs.optional-unknown */
const OptionalUnknown = Schema.optionalKey(Schema.Unknown);

/** @hime5 agent-effect-plugins.agent-plugins-inputs.input-schema */
export const PortableInputSchema = Schema.Struct({
  hook_event_name: Schema.Literals(PORTABLE_EVENTS),
  session_id: Schema.String,
  cwd: Schema.String,
  prompt: Schema.optionalKey(Schema.String),
  tool_use_id: Schema.optionalKey(Schema.String),
  tool_name: Schema.optionalKey(Schema.String),
  tool_input: OptionalUnknown,
  tool_result: OptionalUnknown,
  tool_profile: OptionalUnknown,
  continuation_active: Schema.optionalKey(Schema.Boolean),
});

export type PortableInput = typeof PortableInputSchema.Type;

const profile = <Name extends string, Fields extends Schema.Struct.Fields>(
  name: Name,
  fields: Fields,
): Schema.Struct<{
  readonly name: Schema.Literal<Name>;
  readonly input: Schema.Struct<Fields>;
  readonly result: typeof OptionalUnknown;
}> =>
  Schema.Struct({
    name: Schema.Literal(name),
    input: Schema.Struct(fields),
    result: OptionalUnknown,
  });

/** @hime5 agent-effect-plugins.agent-plugins-inputs.file-operation */
const FileOperationSchema = Schema.Union([
  Schema.Struct({ kind: Schema.Literals(["edit", "write", "delete"]), path: Schema.String }),
  Schema.Struct({ kind: Schema.Literal("move"), from: Schema.String, to: Schema.String }),
]);

export type FileOperation = typeof FileOperationSchema.Type;

/** @hime5 agent-effect-plugins.agent-plugins-inputs.tool-profile */
const ToolProfileSchema = Schema.Union([
  profile("mcp", {
    name: Schema.String,
    arguments: Schema.Record(Schema.String, Schema.Unknown),
  }),
  profile("shell", { command: Schema.String }),
  profile("file.read", { path: Schema.String }),
  profile("file.modify", { operations: Schema.Array(FileOperationSchema) }),
  profile("web.fetch", { url: Schema.String }),
  profile("web.search", { queries: Schema.Array(Schema.String) }),
]);

export type ToolProfile = typeof ToolProfileSchema.Type;

const decodeProfile = Schema.decodeUnknownOption(ToolProfileSchema);

export const profileOf = (input: PortableInput): Option.Option<ToolProfile> =>
  decodeProfile(input.tool_profile);

export const isPortableInput = (raw: unknown): boolean =>
  Predicate.hasProperty(raw, "hook_event_name") && !Predicate.hasProperty(raw, "transcript_path");
