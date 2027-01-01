import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Path,
  Record as Rec,
  Schema,
  Stream,
  pipe,
} from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

import { checkHookBundle } from "./hook-bundle.ts";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));

/** @hime5 plugin-checks.hook-bundle-hook-bundle-test.plugin */
const PLUGIN = `const hook = { entry: new URL("hooks/hello.ts", import.meta.url).href };
export const plugin = { hooks: [{ ...hook, command: ["hooks/generated/hello.js"] }, hook] };
`;
/** @hime5 plugin-checks.hook-bundle-hook-bundle-test.bundled */
const BUNDLED = "plugins/one/hooks/generated/hello.js";
/** @hime5 plugin-checks.hook-bundle-hook-bundle-test.files */
const FILES: Readonly<Record<string, string>> = {
  "plugins/one/package.json": '{ "type": "module" }\n',
  "plugins/one/plugin.ts": PLUGIN,
  "plugins/one/hooks/hello.ts": 'import { greeting } from "words";\nconsole.log(greeting);\n',
  "plugins/plain/package.json": "{}\n",
};
/** @hime5 plugin-checks.hook-bundle-hook-bundle-test.words */
const WORDS: Readonly<Record<string, string>> = {
  "node_modules/words/package.json": '{ "type": "module", "exports": "./index.js" }\n',
  "node_modules/words/index.js": 'export const greeting = "hello";\n',
};
/** @hime5 plugin-checks.hook-bundle-hook-bundle-test.shipped */
const SHIPPED = ["plugins/mstyle", "plugins/mstyle-principles", "plugins/cogload"];
/** @hime5 plugin-checks.hook-bundle-hook-bundle-test.settings */
const SETTINGS = '{"enabledPlugins":{"mstyle-principles@masseater":true}}';

const repositoryWith = Effect.fn(function* repositoryWith(files: Readonly<Record<string, string>>) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fs.makeTempDirectoryScoped({ prefix: "hook-bundle-" });
  yield* Effect.forEach(
    Rec.toEntries(files),
    ([name, text]) => {
      const file = path.join(root, name);
      return fs
        .makeDirectory(path.dirname(file), { recursive: true })
        .pipe(Effect.andThen(fs.writeFileString(file, text)));
    },
    { concurrency: 1, discard: true },
  );
  return root;
});

const messagesOf = Effect.fn(function* messagesOf(root: string) {
  const problems = yield* checkHookBundle(root);
  return pipe(
    problems,
    Arr.map(({ message }) => message),
  );
});

/** @hime5 plugin-checks.hook-bundle-hook-bundle-test.bundles-once */
const bundlesOnce = Effect.gen(function* bundlesOnce() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const root = yield* repositoryWith({ ...FILES, ...WORDS });
  const first = yield* messagesOf(root);
  const second = yield* messagesOf(root);
  yield* fs.remove(path.join(root, "node_modules"), { recursive: true });
  const said = yield* spawner.string(
    ChildProcess.make(process.execPath, [path.join(root, BUNDLED)]),
  );

  expect({ first, second, said }).toStrictEqual({
    first: [expect.stringContaining("rewrote the directory")],
    second: [],
    said: "hello\n",
  });
});

/** @hime5 plugin-checks.hook-bundle-hook-bundle-test.reports-missing */
const reportsMissing = Effect.gen(function* reportsMissing() {
  const root = yield* repositoryWith(FILES);
  const messages = yield* messagesOf(root);

  expect(messages).toStrictEqual([expect.stringContaining("words")]);
});

const withoutPackages = Effect.fn(function* withoutPackages() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* repositoryWith({
    "home/settings.json": SETTINGS,
    "home/.claude/settings.json": SETTINGS,
  });
  yield* Effect.forEach(
    SHIPPED,
    (plugin) =>
      Effect.forEach(
        ["hooks/generated", "package.json", "skills"],
        (name) => {
          const to = path.join(root, plugin, name);
          const copied = fs.copy(
            path.resolve(import.meta.dirname, "../../../..", plugin, name),
            to,
          );
          return fs
            .makeDirectory(path.dirname(to), { recursive: true })
            .pipe(Effect.andThen(copied));
        },
        { concurrency: 1, discard: true },
      ),
    { concurrency: 1, discard: true },
  );
  yield* fs.symlink(
    path.join(root, "plugins/mstyle/skills"),
    path.join(root, "home/.claude/skills"),
  );
  return root;
});

const answered = Effect.fn(function* answered(root: string, hook: string, input: object) {
  const path = yield* Path.Path;
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const home = path.join(root, "home");
  const text = yield* encodeJson({
    session_id: "session",
    transcript_path: path.join(root, "none.jsonl"),
    cwd: home,
    ...input,
  });
  return yield* spawner.string(
    ChildProcess.make(process.execPath, [path.join(root, hook)], {
      stdin: Stream.make(text).pipe(Stream.encodeText),
      env: { HOME: home, CLAUDE_CONFIG_DIR: home, CLAUDE_PROJECT_DIR: home, XDG_CACHE_HOME: home },
      extendEnv: true,
    }),
  );
});

/** @hime5 plugin-checks.hook-bundle-hook-bundle-test.runs-without-packages */
const runsWithoutPackages = Effect.gen(function* runsWithoutPackages() {
  const root = yield* withoutPackages();
  const started = yield* answered(root, "plugins/mstyle/hooks/generated/session-start-style.js", {
    hook_event_name: "SessionStart",
    source: "startup",
  });
  const required = yield* answered(root, "plugins/mstyle/hooks/generated/pre-tool-guard.js", {
    hook_event_name: "PreToolUse",
    tool_name: "Bash",
    tool_input: { command: "ls" },
    tool_use_id: "call",
  });
  const suggested = yield* answered(root, "plugins/cogload/hooks/generated/related-skills.js", {
    hook_event_name: "UserPromptSubmit",
    prompt: "曲やパートを作って分析して確かめたい。music",
  });

  expect(started).toContain("mstyle スキルを読むこと。");
  expect(required).toContain('"permissionDecision":"deny"');
  expect(suggested).toContain("music");
});

/** @hime5 plugin-checks.hook-bundle-hook-bundle-test.guards-without-packages */
const guardsWithoutPackages = Effect.gen(function* guardsWithoutPackages() {
  const root = yield* withoutPackages();
  const guarded = yield* answered(
    root,
    "plugins/mstyle-principles/hooks/generated/pre-tool-guard.js",
    {
      hook_event_name: "PreToolUse",
      tool_name: "Write",
      tool_input: {
        file_path: "plugins/mstyle-principles/skills/principle-naming/SKILL.md",
        content: "",
      },
      tool_use_id: "call",
    },
  );

  expect(guarded).toContain('"permissionDecision":"deny"');
});

layer(nodeServices)("checkHookBundle", (it) => {
  it.effect("bundles a hook with its packages, once", () => Effect.scoped(bundlesOnce));

  it.effect("reports a package that is not installed", () => Effect.scoped(reportsMissing));
});

layer(nodeServices)("the bundled hooks of the plugins", (it) => {
  it.effect("answer where no package is installed", () => Effect.scoped(runsWithoutPackages));

  it.effect("guard the principles where no package is installed", () =>
    Effect.scoped(guardsWithoutPackages),
  );
});
