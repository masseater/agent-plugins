import { Effect, Option, Record as Rec, Schema, pipe } from "effect";

import { inHome, pretty, readText, writeText } from "#hooks/lib/place.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.manifest.file */
const FILE = "synced.json";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.manifest.entry-schema */
const EntrySchema = Schema.Struct({ remote: Schema.String, local: Schema.String });
export type Entry = typeof EntrySchema.Type;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.manifest.manifest-schema */
const ManifestSchema = Schema.Struct({
  project: Schema.String,
  at: Schema.String,
  ignored: Schema.Array(Schema.String),
  files: Schema.Record(Schema.String, EntrySchema),
  logs: Schema.Record(Schema.String, Schema.String),
});
export type Manifest = typeof ManifestSchema.Type;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.manifest.unsent */
export const UNSENT = "";

export const localOf = ({ files }: Manifest, name: string): string =>
  Option.match(Rec.get(files, name), { onNone: () => UNSENT, onSome: ({ local }) => local });

const decodeManifest = Schema.decodeUnknownOption(Schema.fromJsonString(ManifestSchema));

/** @internal */
export const readManifest = Effect.fn(function* readManifest(project: string) {
  const file = yield* inHome(FILE);
  const text = yield* readText(file);
  return pipe(
    text,
    Option.flatMap((found) => decodeManifest(found)),
    Option.filter((manifest) => manifest.project === project),
    Option.getOrElse((): Manifest => ({ project, at: "", ignored: [], files: {}, logs: {} })),
  );
});

/** @internal */
export const writeManifest = Effect.fn(function* writeManifest(manifest: Manifest) {
  const file = yield* inHome(FILE);
  yield* writeText(file, pretty(manifest));
});
