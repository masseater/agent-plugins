import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { describe, expect, it, layer } from "@effect/vitest";
import { Array as Arr, Effect, Schema, pipe } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

import { defineHook } from "#/claude/index.ts";

import { agentPluginsFiles } from "./agent-plugins-files.ts";
import type { PluginData } from "./definition.ts";

/** @hime5 agent-effect-plugins.test.agent-plugins-files.root */
const ROOT = "file:///repo/plugins/guard/";

/** @hime5 agent-effect-plugins.test.agent-plugins-files.plugin-root */
const PLUGIN_ROOT = `\${PLUGIN_ROOT}`;

const decodeJson = Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Unknown));

const hooksOf = Effect.fn(function* hooksOf(plugin: PluginData) {
  const files = yield* agentPluginsFiles(plugin, { name: "guard" });
  const { text } = yield* Effect.fromOption(Arr.last(files));
  return yield* decodeJson(text);
});

/** @hime5 agent-effect-plugins.test.agent-plugins-files.guard */
const guard = defineHook({
  entry: `${ROOT}hooks/guard.ts`,
  on: { PreToolUse: { tools: ["Bash"] }, PostToolUse: {}, SessionEnd: {} },
  timeout: 10,
  run: () => Effect.succeed({}),
});

/** @hime5 agent-effect-plugins.test.agent-plugins-files.bundled-hook */
const bundledHook = defineHook({
  entry: `${ROOT}src/stop.ts`,
  on: { Stop: {}, PreToolUse: {} },
  command: ["dist/main.mjs", "hook", "stop"],
  node: ["--use-env-proxy"],
  run: () => Effect.succeed({}),
});

/** @hime5 agent-effect-plugins.test.agent-plugins-files.hooks-schema */
const HOOKS_SCHEMA = "https://agent-plugins.org/schemas/1.1.0/hooks.schema.json";

/** @hime5 agent-effect-plugins.test.agent-plugins-files.guard-handler */
const GUARD_HANDLER = {
  command: "node",
  args: ["--process-timeout=9000ms", `${PLUGIN_ROOT}/hooks/guard.ts`],
};

/** @hime5 agent-effect-plugins.test.agent-plugins-files.bundled-handler */
const BUNDLED_HANDLER = {
  command: "node",
  args: ["--use-env-proxy", `${PLUGIN_ROOT}/dist/main.mjs`, "hook", "stop"],
};

/** @hime5 agent-effect-plugins.test.agent-plugins-files.writes-the-portable-events */
const writesThePortableEvents = Effect.gen(function* writesThePortableEvents() {
  const hooks = yield* hooksOf({ entry: `${ROOT}plugin.ts`, hooks: [guard, bundledHook] });

  expect(hooks).toStrictEqual({
    $schema: HOOKS_SCHEMA,
    hooks: {
      PreToolUse: [GUARD_HANDLER, BUNDLED_HANDLER],
      PostToolUse: [GUARD_HANDLER],
      Stop: [BUNDLED_HANDLER],
    },
  });
});

/** @hime5 agent-effect-plugins.test.agent-plugins-files.starts-through-the-launcher */
const startsThroughTheLauncher = Effect.gen(function* startsThroughTheLauncher() {
  const hooks = yield* hooksOf({
    entry: `${ROOT}plugin.ts`,
    hooks: [guard],
    launcher: { script: "hooks/start.sh", sessionStartTimeout: 120 },
  });
  const launched = {
    command: "sh",
    args: [`${PLUGIN_ROOT}/hooks/start.sh`, "guard.ts", "--within=9000"],
  };

  expect(hooks).toStrictEqual({
    $schema: HOOKS_SCHEMA,
    hooks: {
      SessionStart: [{ command: "sh", args: [`${PLUGIN_ROOT}/hooks/start.sh`] }],
      PreToolUse: [launched],
      PostToolUse: [launched],
    },
  });
});

/** @hime5 agent-effect-plugins.test.agent-plugins-files.skips-the-hooks-file */
const skipsTheHooksFile = Effect.gen(function* skipsTheHooksFile() {
  const files = yield* agentPluginsFiles({ entry: `${ROOT}plugin.ts` }, { name: "guard" });

  expect(
    pipe(
      files,
      Arr.map(({ path }) => path),
    ),
  ).toStrictEqual(["plugin.json"]);
});

/** @hime5 agent-effect-plugins.test.agent-plugins-files.strict-guard */
const strictGuard = defineHook({
  entry: `${ROOT}hooks/strict.ts`,
  on: { UserPromptSubmit: {}, PreToolUse: {}, Stop: {} },
  timeout: 60,
  onFailure: "block",
  run: () => Effect.succeed({}),
});

/** @hime5 agent-effect-plugins.test.agent-plugins-files.handlers */
const Handlers = Schema.Tuple([
  Schema.Struct({ command: Schema.String, args: Schema.Array(Schema.String) }),
]);

const strictIn = Schema.decodeUnknownEffect(
  Schema.Struct({
    hooks: Schema.Struct({ UserPromptSubmit: Handlers, PreToolUse: Handlers, Stop: Handlers }),
  }),
);

const printedBy = Effect.fn(function* printedBy(command: string, args: readonly string[]) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  return yield* spawner.string(ChildProcess.make(command, args));
});

/** @hime5 agent-effect-plugins.test.agent-plugins-files.program-words */
const PROGRAM_WORDS = 3;

const strictHandlers = Effect.fn(function* strictHandlers() {
  const written = yield* hooksOf({ entry: `${ROOT}plugin.ts`, hooks: [strictGuard] });
  const { hooks } = yield* strictIn(written);
  const [prompted] = hooks.UserPromptSubmit;
  const [called] = hooks.PreToolUse;
  const [stopped] = hooks.Stop;
  return { prompted, called, stopped };
});

/** @hime5 agent-effect-plugins.test.agent-plugins-files.denies-when-the-guard-fails */
const deniesWhenTheGuardFails = Effect.gen(function* deniesWhenTheGuardFails() {
  const { prompted, called, stopped } = yield* strictHandlers();
  const failed = yield* printedBy(called.command, called.args).pipe(Effect.flatMap(decodeJson));

  expect(prompted).toStrictEqual(called);
  expect(Arr.drop(called.args, PROGRAM_WORDS)).toStrictEqual([
    "node",
    "--process-timeout=27000ms",
    `${PLUGIN_ROOT}/hooks/strict.ts`,
  ]);
  expect(stopped.command).toBe("node");
  expect(failed).toStrictEqual({
    decision: "deny",
    reason: "A hook that guards this failed or did not finish in time, so it was stopped.",
  });
});

/** @hime5 agent-effect-plugins.test.agent-plugins-files.passes-on-what-the-guard-answers */
const passesOnWhatTheGuardAnswers = Effect.gen(function* passesOnWhatTheGuardAnswers() {
  const { called } = yield* strictHandlers();
  const wrapper = Arr.take(called.args, PROGRAM_WORDS);
  const silent = yield* printedBy(called.command, [...wrapper, "true"]);
  const answered = yield* printedBy(called.command, [...wrapper, "echo", "an answer"]);

  expect([silent, answered]).toStrictEqual(["", "an answer"]);
});

layer(nodeServices)("agentPluginsFiles with onFailure", (test) => {
  test.effect("denies when the guard cannot run", () => deniesWhenTheGuardFails);

  test.effect("passes on what the guard answers", () => passesOnWhatTheGuardAnswers);
});

describe("agentPluginsFiles", () => {
  it.effect("writes the events that Agent Plugins has", () => writesThePortableEvents);

  it.effect("starts the hooks through the launcher", () => startsThroughTheLauncher);

  it.effect("writes no hooks file for a plugin without hooks", () => skipsTheHooksFile);
});
