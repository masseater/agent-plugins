import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { handleHook } from "@r_masseater/agent-effect-plugins";
import {
  Array as Arr,
  ConfigProvider,
  Effect,
  FileSystem,
  Layer,
  Predicate,
  Ref,
  Schema,
  Sink,
  Stdio,
  Stream,
} from "effect";
import { Digest } from "effect/crypto";

import { STYLE_SKILL } from "./lib/index.ts";
import { preToolGuard } from "./pre-tool-guard.ts";
import { preToolStyle } from "./pre-tool-style.ts";

/** @hime5 mstyle.hooks.pre-tool-guard-style-test.unread-style-reason */
const UNREAD_STYLE_REASON = `${STYLE_SKILL} スキルを読むこと。`;

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));
const decodeJson = Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Unknown));

/** @hime5 mstyle.hooks.pre-tool-guard.style.test.call */
interface Call {
  readonly hook: typeof preToolGuard | typeof preToolStyle;
  readonly input: object;
}

const runAntigravity = Effect.fn(function* runAntigravity(dataDir: string, call: Call) {
  const chunks = yield* Ref.make<readonly string[]>([]);
  const record = (parts: readonly (string | Uint8Array)[]): Effect.Effect<void> =>
    Ref.update(chunks, Arr.appendAll(Arr.filter(Predicate.isString)(parts)));
  const text = yield* encodeJson(call.input);
  const stdio = Stdio.make({
    args: Effect.succeed([]),
    stdout: () => Sink.forEachArray(record),
    stderr: () => Sink.drain,
    stdin: Stream.make(new TextEncoder().encode(text)),
  });
  yield* handleHook(call.hook).pipe(
    Effect.provideService(Stdio.Stdio, stdio),
    Effect.provideService(
      ConfigProvider.ConfigProvider,
      ConfigProvider.fromEnvRecord({
        XDG_CACHE_HOME: dataDir,
        CLAUDE_CONFIG_DIR: dataDir,
        CLAUDE_PROJECT_DIR: dataDir,
      }),
    ),
  );
  const output = yield* Ref.get(chunks);
  return yield* decodeJson(Arr.join(output, ""));
});

const toolInput = (conversationId: string, name: string, args: object): object => ({
  conversationId,
  transcriptPath: "",
  cwd: "/repo",
  hookEventName: "PreToolUse",
  toolCall: { id: "t", name, args },
});

const toolCall = (conversationId: string, name: string, args: object): Call => ({
  hook: preToolStyle,
  input: toolInput(conversationId, name, args),
});

const runCommand = (conversationId: string): Call => ({
  hook: preToolGuard,
  input: toolInput(conversationId, "run_command", { CommandLine: "git status" }),
});

const makeDataDir = Effect.fn(function* makeDataDir() {
  const fs = yield* FileSystem.FileSystem;
  const dataDir = yield* fs.makeTempDirectoryScoped({ prefix: "mstyle-reads-" });
  yield* fs.writeFileString(
    `${dataDir}/settings.json`,
    '{"enabledPlugins":{"mstyle-principles@masseater":true}}',
  );
  return dataDir;
});

const unlocksAfterLookupSkills = Effect.fn(function* unlocksAfterLookupSkills() {
  const dataDir = yield* makeDataDir();
  const conv = "antigravity-multi-skill";
  const answers = yield* Effect.forEach(
    [
      runCommand(conv),
      toolCall(conv, "lookup_skills", { skill_names: ["cognitive-load", "other"] }),
      runCommand(conv),
      toolCall(conv, "lookup_skills", { skill_names: ["cognitive-load", "mstyle"] }),
      runCommand(conv),
    ],
    (call) => runAntigravity(dataDir, call),
    { concurrency: 1 },
  );

  expect(answers).toStrictEqual([
    { decision: "deny", reason: UNREAD_STYLE_REASON },
    expect.not.objectContaining({ decision: "deny" }),
    { decision: "deny", reason: UNREAD_STYLE_REASON },
    expect.not.objectContaining({ decision: "deny" }),
    expect.not.objectContaining({ decision: "deny" }),
  ]);
});

const unlocksAfterLookupSkill = Effect.fn(function* unlocksAfterLookupSkill() {
  const dataDir = yield* makeDataDir();
  const conv = "antigravity-single-skill";

  const readStyle = yield* runAntigravity(
    dataDir,
    toolCall(conv, "lookup_skill", { skill_name: "mstyle:mstyle" }),
  );
  const afterRead = yield* runAntigravity(dataDir, runCommand(conv));

  expect([readStyle, afterRead]).toStrictEqual([
    expect.not.objectContaining({ decision: "deny" }),
    expect.not.objectContaining({ decision: "deny" }),
  ]);
});

layer(Layer.mergeAll(nodeServices, Digest.layerWebCrypto))(
  "pre-tool-guard.ts and pre-tool-style.ts: Antigravity lookup_skills flow",
  (test) => {
    test.effect("recognizes reading mstyle via lookup_skills and unlocks later tool calls", () =>
      unlocksAfterLookupSkills(),
    );

    test.effect("recognizes reading qualified mstyle via lookup_skill", () =>
      unlocksAfterLookupSkill(),
    );
  },
);
