import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect, Record, String as Str, pipe } from "effect";

import { defineHook } from "#/claude/index.ts";

import { orphanedFiles } from "./orphaned.ts";
import { pluginFiles } from "./plugin.ts";
import type { PluginDefinition } from "./plugin.ts";

/** @hime5 agent-effect-plugins.test.orphaned.root */
const ROOT = "file:///repo/plugins/guard/";

/** @hime5 agent-effect-plugins.test.orphaned.fields */
const FIELDS = { name: "guard", description: "Guards" };

/** @hime5 agent-effect-plugins.test.orphaned.files */
type Files = Readonly<Record<string, string>>;

/** @hime5 agent-effect-plugins.test.orphaned.guard */
const guard = defineHook({
  entry: `${ROOT}hooks/guard.ts`,
  on: { SessionStart: {}, UserPromptSubmit: {}, PreToolUse: { tools: ["Bash"] }, Stop: {} },
  onFailure: "block",
  run: () => Effect.succeed({}),
});

/** @hime5 agent-effect-plugins.test.orphaned.limited */
const limited = defineHook({
  entry: `${ROOT}hooks/limited.ts`,
  on: { PreToolUse: { matcher: "^Read$" }, SessionEnd: {} },
  timeout: 10,
  node: ["--use-env-proxy"],
  run: () => Effect.succeed({}),
});

/** @hime5 agent-effect-plugins.test.orphaned.bundled */
const bundled = defineHook({
  entry: `${ROOT}src/bundled.ts`,
  command: ["dist/cli.mjs", "hook"],
  on: { Stop: {} },
  run: () => Effect.succeed({}),
});

/** @hime5 agent-effect-plugins.test.orphaned.without-hooks */
const WITHOUT_HOOKS: PluginDefinition = { entry: `${ROOT}plugin.ts`, manifest: { license: "MIT" } };

/** @hime5 agent-effect-plugins.test.orphaned.launcher */
const launcher = { script: "hooks/start.sh", sessionStartTimeout: 120 };

/** @hime5 agent-effect-plugins.test.orphaned.hooked */
const HOOKED: readonly PluginDefinition[] = [
  { ...WITHOUT_HOOKS, hooks: [guard, limited, bundled] },
  { ...WITHOUT_HOOKS, hooks: [guard, limited, bundled], launcher },
  { ...WITHOUT_HOOKS, hooks: [limited], launcher },
  { ...WITHOUT_HOOKS, modules: ["./mod.ts"], hooks: [limited] },
];

const writtenBy = (plugin: PluginDefinition, fields = FIELDS): Effect.Effect<Files> =>
  pluginFiles(plugin, fields).pipe(
    Effect.orDie,
    Effect.map(Arr.map(({ path, text }) => [path, text] as const)),
    Effect.map(Record.fromEntries),
  );

const orphanedIn = Effect.fn(function* orphanedIn(
  files: Files,
  plugin: PluginDefinition,
  fields: Readonly<typeof FIELDS> = FIELDS,
) {
  const generated = yield* pluginFiles(plugin, fields).pipe(Effect.orDie);
  return yield* orphanedFiles(generated, (path) => Effect.succeed(Record.get(files, path)));
});

/** @hime5 agent-effect-plugins.test.orphaned.lists-what-the-hooks-left */
const listsWhatTheHooksLeft = Effect.gen(function* listsWhatTheHooksLeft() {
  const orphaned = yield* Effect.forEach(
    HOOKED,
    (plugin) => writtenBy(plugin).pipe(Effect.flatMap((files) => orphanedIn(files, WITHOUT_HOOKS))),
    { concurrency: 1 },
  );

  expect(orphaned).toStrictEqual(
    pipe(
      HOOKED,
      Arr.map(() => ["hooks.json", "hooks/hooks.json"]),
    ),
  );
});

/** @hime5 agent-effect-plugins.test.orphaned.lists-what-antigravity-left */
const listsWhatAntigravityLeft = Effect.gen(function* listsWhatAntigravityLeft() {
  const rootHooks = "antigravity";
  const unhooked = yield* Effect.forEach(
    HOOKED,
    (plugin) =>
      writtenBy({ ...plugin, rootHooks }).pipe(
        Effect.flatMap((files) => orphanedIn(files, { ...WITHOUT_HOOKS, rootHooks })),
      ),
    { concurrency: 1 },
  );
  const files = yield* writtenBy({ ...WITHOUT_HOOKS, hooks: [guard], rootHooks });
  const moved = yield* orphanedIn(
    files,
    { ...WITHOUT_HOOKS, hooks: [guard] },
    { name: "guard", description: "Guards more" },
  );

  expect(unhooked).toStrictEqual(
    pipe(
      HOOKED,
      Arr.map(() => ["hooks.json", "hooks/hooks.json"]),
    ),
  );
  expect(moved).toStrictEqual([".antigravity-plugin/plugin.json"]);
});

/** @hime5 agent-effect-plugins.test.orphaned.lists-a-moved-hooks-file */
const listsAMovedHooksFile = Effect.gen(function* listsAMovedHooksFile() {
  const byDefault: PluginDefinition = { ...WITHOUT_HOOKS, hooks: [guard] };
  const named = { ...byDefault, hooksFile: "related/hooks.json" };
  const before = yield* writtenBy(byDefault);
  const after = yield* writtenBy(named);
  const toNamed = yield* orphanedIn(before, named);
  const toDefault = yield* orphanedIn(after, byDefault);

  expect([toNamed, toDefault]).toStrictEqual([["hooks/hooks.json"], ["related/hooks.json"]]);
});

/** @hime5 agent-effect-plugins.test.orphaned.lists-nothing-that-is-generated */
const listsNothingThatIsGenerated = Effect.gen(function* listsNothingThatIsGenerated() {
  const orphaned = yield* Effect.forEach(
    [...HOOKED, WITHOUT_HOOKS],
    (plugin) => writtenBy(plugin).pipe(Effect.flatMap((files) => orphanedIn(files, plugin))),
    { concurrency: 1 },
  );

  expect(Arr.flatten(orphaned)).toStrictEqual([]);
});

/** @hime5 agent-effect-plugins.test.orphaned.claude-by-hand */
const CLAUDE_BY_HAND = `{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "\${CLAUDE_PLUGIN_ROOT}/hooks/stop.sh",
            "args": []
          }
        ]
      }
    ]
  }
}
`;

/** @hime5 agent-effect-plugins.test.orphaned.portable-by-hand */
const PORTABLE_BY_HAND = `{
  "$schema": "https://agent-plugins.org/schemas/1.1.0/hooks.schema.json",
  "hooks": {
    "PreToolUse": [
      {
        "command": "./scripts/guard-tool.sh"
      }
    ]
  }
}
`;

/** @hime5 agent-effect-plugins.test.orphaned.antigravity-by-hand */
const ANTIGRAVITY_BY_HAND = `{
  "my-linter-hook": {
    "Stop": [
      {
        "type": "command",
        "command": "node ./scripts/lint.js"
      }
    ]
  }
}
`;

/** @hime5 agent-effect-plugins.test.orphaned.manifest-by-hand */
const MANIFEST_BY_HAND = `{
  "$schema": "https://antigravity.google/schemas/v1/plugin.json",
  "name": "guard",
  "description": "Guards"
}
`;

/** @hime5 agent-effect-plugins.test.orphaned.by-hand */
const BY_HAND: readonly Files[] = [
  { "hooks/hooks.json": CLAUDE_BY_HAND, "hooks.json": PORTABLE_BY_HAND },
  { "hooks.json": ANTIGRAVITY_BY_HAND, ".antigravity-plugin/plugin.json": MANIFEST_BY_HAND },
  { "hooks/hooks.json": "", "hooks.json": "{}" },
  { ".claude-plugin/plugin.json": `{ "name": "guard", "hooks": "./../other/hooks.json" }` },
];

/** @hime5 agent-effect-plugins.test.orphaned.keeps-what-a-person-wrote */
const keepsWhatAPersonWrote = Effect.gen(function* keepsWhatAPersonWrote() {
  const generated = yield* writtenBy({ ...WITHOUT_HOOKS, hooks: [guard] });
  const edits = [
    Str.replace(`"command": "node"`, `"command": "python3"`),
    Str.replace(`"hooks": {`, `"description": "mine",\n  "hooks": {`),
    Str.replaceAll("  ", "    "),
  ];
  const edited = pipe(
    edits,
    Arr.map((edit) => pipe(generated, Record.map(edit))),
  );
  const orphaned = yield* Effect.forEach(
    [...BY_HAND, ...edited],
    (files) => orphanedIn(files, WITHOUT_HOOKS),
    { concurrency: 1 },
  );

  expect(Arr.flatten(orphaned)).toStrictEqual([]);
});

describe("orphanedFiles", () => {
  it.effect(
    "lists the hooks files of a plugin that has no hooks left",
    () => listsWhatTheHooksLeft,
  );

  it.effect("lists the files that Antigravity's own format left", () => listsWhatAntigravityLeft);

  it.effect("lists a hooks file that moved", () => listsAMovedHooksFile);

  it.effect("lists nothing that plugin.ts still makes", () => listsNothingThatIsGenerated);

  it.effect("leaves alone what a person wrote or edited", () => keepsWhatAPersonWrote);
});
