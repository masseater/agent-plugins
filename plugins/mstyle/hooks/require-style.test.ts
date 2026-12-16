import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { handleHook } from "@r_masseater/agent-effect-plugins";
import {
  Array as Arr,
  ConfigProvider,
  Effect,
  FileSystem,
  Predicate,
  Ref,
  Schema,
  Sink,
  Stdio,
  Stream,
} from "effect";

import { STYLE_REASON } from "./lib/index.ts";
import { requireStyle } from "./require-style.ts";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));
const decodeJson = Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Unknown));

const runAntigravity = Effect.fn("runAntigravity")(function* runAntigravity(
  dataDir: string,
  input: object,
) {
  const chunks = yield* Ref.make<readonly string[]>([]);
  const record = (parts: readonly (string | Uint8Array)[]): Effect.Effect<void> =>
    Ref.update(chunks, Arr.appendAll(Arr.filter(Predicate.isString)(parts)));
  const text = yield* encodeJson(input);
  const stdio = Stdio.make({
    args: Effect.succeed([]),
    stdout: () => Sink.forEachArray(record),
    stderr: () => Sink.drain,
    stdin: Stream.make(new TextEncoder().encode(text)),
  });
  yield* handleHook(requireStyle).pipe(
    Effect.provideService(Stdio.Stdio, stdio),
    Effect.provideService(
      ConfigProvider.ConfigProvider,
      ConfigProvider.fromEnvRecord({ CLAUDE_PLUGIN_DATA: dataDir }),
    ),
  );
  const output = yield* Ref.get(chunks);
  return yield* decodeJson(Arr.join(output, ""));
});

const toolCall = (conversationId: string, name: string, args: object): object => ({
  conversationId,
  transcriptPath: "",
  cwd: "/repo",
  hookEventName: "PreToolUse",
  toolCall: { id: "t", name, args },
});

const runCommand = (conversationId: string): object =>
  toolCall(conversationId, "run_command", { CommandLine: "git status" });

const unlocksAfterLookupSkills = Effect.fn("unlocksAfterLookupSkills")(
  function* unlocksAfterLookupSkills() {
    const fs = yield* FileSystem.FileSystem;
    const dataDir = yield* fs.makeTempDirectoryScoped({ prefix: "mstyle-reads-" });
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
      { decision: "deny", reason: STYLE_REASON },
      expect.not.objectContaining({ decision: "deny" }),
      { decision: "deny", reason: STYLE_REASON },
      expect.not.objectContaining({ decision: "deny" }),
      expect.not.objectContaining({ decision: "deny" }),
    ]);
  },
);

const unlocksAfterLookupSkill = Effect.fn("unlocksAfterLookupSkill")(
  function* unlocksAfterLookupSkill() {
    const fs = yield* FileSystem.FileSystem;
    const dataDir = yield* fs.makeTempDirectoryScoped({ prefix: "mstyle-reads-" });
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
  },
);

layer(nodeServices)("require-style.ts: Antigravity lookup_skills flow", (test) => {
  test.effect("recognizes reading mstyle via lookup_skills and unlocks later tool calls", () =>
    unlocksAfterLookupSkills(),
  );

  test.effect("recognizes reading qualified mstyle via lookup_skill", () =>
    unlocksAfterLookupSkill(),
  );
});
