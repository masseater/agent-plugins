import { Array as Arr, Effect, Option, Schema, String as Str, pipe } from "effect";

import { isGeneratedAgentPluginsHooks } from "./agent-plugins-files.ts";
import { ANTIGRAVITY_HOOKS_FILE, ANTIGRAVITY_MANIFEST_FILE } from "./antigravity-files.ts";
import {
  isGeneratedAntigravityHooks,
  isGeneratedAntigravityManifest,
} from "./antigravity-generated.ts";
import { DEFAULT_HOOKS_FILE, MANIFEST_FILE, isGeneratedClaudeHooks } from "./claude-files.ts";
import type { PluginFile } from "./plugin-file.ts";

/** @hime5 agent-effect-plugins.orphaned.place */
type Place = Readonly<{ path: string; isGenerated: (text: string) => boolean }>;

/** @hime5 agent-effect-plugins.orphaned.here */
const HERE = "./";

/** @hime5 agent-effect-plugins.orphaned.parent */
const PARENT = "..";

const decodeManifest = Schema.decodeOption(
  Schema.fromJsonString(Schema.Struct({ hooks: Schema.String })),
);

const isInside = (path: string): boolean => !Arr.contains(Str.split("/")(path), PARENT);

const hooksFileNamedIn = (manifest: string): Option.Option<string> =>
  pipe(
    decodeManifest(manifest),
    Option.map(({ hooks }) => hooks),
    Option.filter(Str.startsWith(HERE)),
    Option.map(Str.slice(HERE.length)),
    Option.filter(isInside),
  );

const placesOf = (
  files: readonly PluginFile[],
  manifest: Option.Option<string>,
): readonly Place[] => {
  const claudeHooks = [
    DEFAULT_HOOKS_FILE,
    ...pipe(manifest, Option.flatMap(hooksFileNamedIn), Option.toArray),
  ];
  return [
    { path: ANTIGRAVITY_HOOKS_FILE, isGenerated: isGeneratedAgentPluginsHooks },
    { path: ANTIGRAVITY_HOOKS_FILE, isGenerated: isGeneratedAntigravityHooks },
    { path: ANTIGRAVITY_MANIFEST_FILE, isGenerated: isGeneratedAntigravityManifest(files) },
    ...pipe(
      Arr.dedupe(claudeHooks),
      Arr.map((path) => ({ path, isGenerated: isGeneratedClaudeHooks })),
    ),
  ];
};

export const orphanedFiles = <Failure, Requirements>(
  files: readonly PluginFile[],
  current: (path: string) => Effect.Effect<Option.Option<string>, Failure, Requirements>,
): Effect.Effect<readonly string[], Failure, Requirements> =>
  Effect.gen(function* findOrphaned() {
    const manifest = yield* current(MANIFEST_FILE);
    const written = new Set(
      pipe(
        files,
        Arr.map(({ path }) => path),
      ),
    );
    const unwritten = pipe(
      placesOf(files, manifest),
      Arr.filter(({ path }) => !written.has(path)),
    );
    const found = yield* Effect.forEach(
      unwritten,
      ({ path, isGenerated }) =>
        current(path).pipe(Effect.map(Option.filter(isGenerated)), Effect.map(Option.as(path))),
      { concurrency: 1 },
    );
    return Arr.getSomes(found);
  });
