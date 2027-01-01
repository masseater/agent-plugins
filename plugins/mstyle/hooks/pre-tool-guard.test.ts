import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Effect, FileSystem, Path, Schema, Stream } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));
/** @hime5 mstyle.hooks.pre-tool-guard.test.no-verify */
const NO_VERIFY = ["--no", "verify"].join("-");
/** @hime5 mstyle.hooks.pre-tool-guard.test.principles-on */
const PRINCIPLES_ON = '{"enabledPlugins":{"mstyle-principles@masseater":true}}';
/** @hime5 mstyle.hooks.pre-tool-guard.test.deny */
const DENY = '"permissionDecision":"deny"';
/** @hime5 mstyle.hooks.pre-tool-guard.test.timeout */
const TIMEOUT = 60_000;
/** @hime5 mstyle.hooks.pre-tool-guard.test.call */
const CALL = {
  session_id: "s",
  cwd: "/",
  hook_event_name: "PreToolUse",
  tool_use_id: "t",
};

/** @hime5 mstyle.hooks.pre-tool-guard.test.usecase */
const USECASE = "../skills/mstyle/usecases/fix-bug.md";

const readTranscript = Effect.fn(function* readTranscript(dir: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const line = yield* encodeJson({
    type: "assistant",
    message: {
      content: [
        { type: "tool_use", id: "s", name: "Skill", input: { skill: "mstyle:mstyle" } },
        {
          type: "tool_use",
          id: "r",
          name: "Read",
          input: { file_path: path.resolve(import.meta.dirname, USECASE) },
        },
      ],
    },
  });
  const file = path.join(dir, "session.jsonl");
  yield* fs.writeFileString(file, `${line}\n`);
  return file;
});

const configDir = Effect.fn(function* configDir(settings: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const dir = yield* fs.makeTempDirectoryScoped({ prefix: "mstyle-config-" });
  yield* fs.writeFileString(path.join(dir, "settings.json"), settings);
  return dir;
});

const guarded = Effect.fn(function* guarded(input: object, settings: string) {
  const path = yield* Path.Path;
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const dir = yield* configDir(settings);
  const transcript = yield* readTranscript(dir);
  const text = yield* encodeJson({ ...CALL, transcript_path: transcript, ...input });
  const entry = path.join(import.meta.dirname, "pre-tool-guard.ts");
  return yield* spawner.string(
    ChildProcess.make(process.execPath, [entry], {
      stdin: Stream.make(text).pipe(Stream.encodeText),
      env: { CLAUDE_CONFIG_DIR: dir, CLAUDE_PROJECT_DIR: dir, XDG_CACHE_HOME: dir },
      extendEnv: true,
    }),
  );
});

const bash = (command: string): { readonly tool_name: string; readonly tool_input: object } => ({
  tool_name: "Bash",
  tool_input: { command },
});

layer(nodeServices)("pre-tool-guard.ts: files that a command generates", (test) => {
  test.effect(
    "denies an edit under generated/",
    () =>
      Effect.gen(function* deniesGenerated() {
        const edit = {
          tool_name: "Edit",
          tool_input: { file_path: "/r/src/generated/a.ts", old_string: "a", new_string: "b" },
        };
        const output = yield* guarded(edit, PRINCIPLES_ON);

        expect(output).toContain(DENY);
      }),
    TIMEOUT,
  );
});

layer(nodeServices)("pre-tool-guard.ts: the hook command Claude Code runs", (test) => {
  test.effect(
    "denies a bypass and still runs the AI Gateway guard",
    () =>
      Effect.gen(function* denies() {
        const [bypass, gateway] = yield* Effect.all(
          [
            guarded(bash(`git push ${NO_VERIFY}`), PRINCIPLES_ON),
            guarded(
              bash("curl -X POST https://api.cloudflare.com/client/v4/accounts/a/ai/run/@cf/m"),
              PRINCIPLES_ON,
            ),
          ],
          { concurrency: "unbounded" },
        );

        expect([bypass, gateway]).toStrictEqual([
          expect.stringContaining(DENY),
          expect.stringContaining("cf-aig-gateway-id"),
        ]);
      }),
    TIMEOUT,
  );

  test.effect(
    "prints nothing for ordinary work",
    () =>
      Effect.gen(function* ordinary() {
        const output = yield* guarded(bash("git push -u origin HEAD"), PRINCIPLES_ON);

        expect(output).toBe("");
      }),
    TIMEOUT,
  );

  test.effect(
    "stops work while the principles plugin is off",
    () =>
      Effect.gen(function* stops() {
        const output = yield* guarded(
          { tool_name: "Edit", tool_input: { file_path: "/r/a.ts" } },
          "{}",
        );

        expect(output).toStrictEqual(expect.stringContaining("mstyle-principles"));
        expect(output).toStrictEqual(expect.stringContaining(DENY));
      }),
    TIMEOUT,
  );
});

layer(nodeServices)("pre-tool-guard.ts: a session that read nothing", (test) => {
  test.effect(
    "asks for the style skill in a session that did not read it",
    () =>
      Effect.gen(function* asksForStyle() {
        const output = yield* guarded(
          { ...bash("git status"), transcript_path: "/none.jsonl" },
          PRINCIPLES_ON,
        );

        expect(output).toContain(DENY);
        expect(output).toContain("mstyle スキルを読むこと。");
      }),
    TIMEOUT,
  );
});

const writeFile = Effect.fn(function* writeFile(file: string, content: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  yield* fs.makeDirectory(path.dirname(file), { recursive: true });
  yield* fs.writeFileString(file, content);
});

const runInAntigravity = Effect.fn(function* runInAntigravity(
  options: Readonly<{
    readonly pluginRoot: string;
    readonly home: string;
    readonly claudeDir: string;
    readonly cwd: string;
  }>,
) {
  const path = yield* Path.Path;
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const transcript = yield* readTranscript(options.pluginRoot);
  const text = yield* encodeJson({
    conversationId: "c1",
    transcriptPath: transcript,
    cwd: options.cwd,
    hookEventName: "PreToolUse",
    toolCall: {
      id: "t",
      name: "edit_file",
      args: { Path: "/r/a.ts", Target: "a", Replacement: "b" },
    },
  });
  const entry = path.join(import.meta.dirname, "pre-tool-guard.ts");
  return yield* spawner.string(
    ChildProcess.make(process.execPath, [entry], {
      cwd: options.pluginRoot,
      stdin: Stream.make(text).pipe(Stream.encodeText),
      env: {
        HOME: options.home,
        CLAUDE_CONFIG_DIR: options.claudeDir,
        CLAUDE_PROJECT_DIR: "",
        GEMINI_HOME: "",
        XDG_CACHE_HOME: options.pluginRoot,
      },
      extendEnv: true,
    }),
  );
});

const makeAntigravityBox = Effect.fn(function* makeAntigravityBox() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fs.makeTempDirectoryScoped({ prefix: "mstyle-agy-" });
  const pluginRoot = path.join(root, "plugin-root");
  const projectWithClaude = path.join(root, "project-claude");
  const projectEmpty = path.join(root, "project-empty");
  yield* fs.makeDirectory(pluginRoot, { recursive: true });
  yield* fs.makeDirectory(projectEmpty, { recursive: true });
  yield* writeFile(path.join(projectWithClaude, ".claude", "settings.json"), PRINCIPLES_ON);
  return {
    root,
    pluginRoot,
    home: path.join(root, "home"),
    claudeDir: path.join(root, "claude"),
    projectWithClaude,
    projectEmpty,
  };
});

const registerInGeminiPlugins = Effect.fn(function* registerInGeminiPlugins(
  root: string,
  home: string,
) {
  const path = yield* Path.Path;
  const pluginsDir = path.join(root, "plugins");
  const manifest = path.join(pluginsDir, "mstyle-principles", ".antigravity-plugin", "plugin.json");
  yield* writeFile(manifest, '{"name":"mstyle-principles"}');
  const pluginsJson = yield* encodeJson({ entries: [{ path: pluginsDir }] });
  yield* writeFile(path.join(home, ".gemini", "config", "plugins.json"), pluginsJson);
});

const allowsInAntigravity = Effect.fn(function* allowsInAntigravity() {
  const [unregistered, registered] = yield* Effect.all(
    [makeAntigravityBox(), makeAntigravityBox()],
    { concurrency: "unbounded" },
  );
  yield* registerInGeminiPlugins(registered.root, registered.home);

  const unregisteredBase = {
    pluginRoot: unregistered.pluginRoot,
    home: unregistered.home,
    claudeDir: unregistered.claudeDir,
  };
  const [allowedByCwd, deniedWithout, allowedByPluginsJson] = yield* Effect.all(
    [
      runInAntigravity({ ...unregisteredBase, cwd: unregistered.projectWithClaude }),
      runInAntigravity({ ...unregisteredBase, cwd: unregistered.projectEmpty }),
      runInAntigravity({
        pluginRoot: registered.pluginRoot,
        home: registered.home,
        claudeDir: registered.claudeDir,
        cwd: registered.projectEmpty,
      }),
    ],
    { concurrency: "unbounded" },
  );

  expect(allowedByCwd).not.toContain('"decision":"deny"');
  expect(deniedWithout).toContain('"decision":"deny"');
  expect(allowedByPluginsJson).not.toContain('"decision":"deny"');
});

layer(nodeServices)("pre-tool-guard.ts: Antigravity hook invocation", (test) => {
  test.effect(
    "allows edits when hook input cwd or ~/.gemini/config/plugins.json has principles",
    () => allowsInAntigravity(),
    TIMEOUT,
  );
});
