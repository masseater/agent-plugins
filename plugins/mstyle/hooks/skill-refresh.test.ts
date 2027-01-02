import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Option,
  Path,
  Schema,
  Stream,
  String as Str,
  pipe,
} from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));
/** @hime5 mstyle.hooks.skill-refresh.test.skill */
const SKILL = "demo:rule";
/** @hime5 mstyle.hooks.skill-refresh.test.body */
const BODY = `# rule\n\nScripts are in \${CLAUDE_SKILL_DIR}/scripts.\nEnd every answer with PLUM-7.`;
/** @hime5 mstyle.hooks.skill-refresh.test.new-body */
const NEW_BODY = "# rule\n\nEnd every answer with KIWI-3.";
/** @hime5 mstyle.hooks.skill-refresh.test.tagged-body */
const TAGGED_BODY =
  "# rule\n\nRead <skill:demo#other>, then bump @<version> & <p>.\nEnd every answer with PEAR-9.";
/** @hime5 mstyle.hooks.skill-refresh.test.long-line */
const LONG_LINE = "長い規則。";
/** @hime5 mstyle.hooks.skill-refresh.test.long-repeat */
const LONG_REPEAT = 2000;
/** @hime5 mstyle.hooks.skill-refresh.test.installed-generation */
const INSTALLED_GENERATION = 1;
/** @hime5 mstyle.hooks.skill-refresh.test.second-generation */
const SECOND_GENERATION = 2;
/** @hime5 mstyle.hooks.skill-refresh.test.ask */
const ASK = "Skill ツールで呼び直して";
/** @hime5 mstyle.hooks.skill-refresh.test.timeout */
const TIMEOUT = 60_000;

/** @hime5 mstyle.hooks.skill-refresh.test.place */
interface Place {
  readonly data: string;
  readonly transcript: string;
  readonly account: string;
}

const frontmatter = (body: string): string =>
  `---\nname: rule\ndescription: A rule.\n---\n\n${body}\n`;

const skillDir = (place: Place, generation: number): string => {
  if (generation === INSTALLED_GENERATION) {
    return `${place.account}/demo/skills/rule`;
  }
  return `${place.account}/demo~g${generation}/skills/rule`;
};

const filled = (body: string, dir: string): string =>
  Str.replaceAll(`\${CLAUDE_SKILL_DIR}`, dir)(body);

const placed = Effect.fn(function* placed() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fs.makeTempDirectoryScoped({ prefix: "skill-refresh-" });
  const account = path.join(root, "plugins", "synced", "account");
  yield* fs.makeDirectory(account, { recursive: true });
  return {
    data: path.join(root, "data"),
    transcript: path.join(root, "session.jsonl"),
    account,
  } satisfies Place;
});

const release = Effect.fn(function* release(place: Place, generation: number, body: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const dir = skillDir(place, generation);
  yield* fs.makeDirectory(dir, { recursive: true });
  yield* fs.writeFileString(path.join(dir, "SKILL.md"), frontmatter(body));
  const manifest = yield* encodeJson({ plugins: [{ name: "demo", version: "1", generation }] });
  yield* fs.writeFileString(path.join(place.account, "manifest.json"), manifest);
});

const releasedOther = Effect.fn(function* releasedOther(place: Place, body: string) {
  const fs = yield* FileSystem.FileSystem;
  const dir = `${place.account}/demo/skills/other`;
  yield* fs.makeDirectory(dir, { recursive: true });
  yield* fs.writeFileString(`${dir}/SKILL.md`, frontmatter(body));
  return dir;
});

const called = (id: string): object => ({
  type: "assistant",
  message: { content: [{ type: "tool_use", id, name: "Skill", input: { skill: SKILL } }] },
});

const loaded = (id: string, dir: string, body: string): object => ({
  type: "user",
  isMeta: true,
  uuid: `meta-${id}`,
  sourceToolUseID: id,
  message: {
    content: [
      { type: "text", text: `Base directory for this skill: ${dir}\n\n${filled(body, dir)}` },
    ],
  },
});

const boundary = (preserved: readonly string[]): object => ({
  type: "system",
  subtype: "compact_boundary",
  compactMetadata: { preservedMessages: { uuids: preserved } },
});

const reattached = (dir: string, body: string): object => ({
  type: "attachment",
  uuid: "reattached",
  attachment: {
    type: "invoked_skills",
    skills: [
      {
        name: SKILL,
        path: "plugin:demo:rule",
        content: `Base directory for this skill: ${dir}\n\n${filled(body, dir)}`,
      },
    ],
  },
});

const injected = (context: string): object => ({
  type: "attachment",
  uuid: "injected",
  attachment: { type: "hook_additional_context", content: [context] },
});

const write = Effect.fn(function* write(place: Place, lines: readonly object[]) {
  const fs = yield* FileSystem.FileSystem;
  const texts = yield* Effect.forEach(lines, (line) => encodeJson(line), {
    concurrency: 1,
  });
  yield* fs.writeFileString(place.transcript, `${Arr.join(texts, "\n")}\n`, { flag: "a" });
});

const refreshed = Effect.fn(function* refreshed(place: Place, extra: object) {
  const path = yield* Path.Path;
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const text = yield* encodeJson({
    session_id: "session",
    transcript_path: place.transcript,
    cwd: "/",
    hook_event_name: "UserPromptSubmit",
    prompt: "hi",
    ...extra,
  });
  return yield* spawner.string(
    ChildProcess.make(process.execPath, [path.join(import.meta.dirname, "skill-refresh.ts")], {
      stdin: Stream.make(text).pipe(Stream.encodeText),
      env: { XDG_CACHE_HOME: place.data },
      extendEnv: true,
    }),
  );
});

/** @hime5 mstyle.hooks.skill-refresh.test.answer */
const Answer = Schema.Struct({
  hookSpecificOutput: Schema.Struct({ additionalContext: Schema.String }),
});
const decodeAnswer = Schema.decodeUnknownOption(Schema.fromJsonString(Answer));

const contextOf = (output: string): string =>
  Option.match(decodeAnswer(output), {
    onNone: () => "",
    onSome: (answer) => answer.hookSpecificOutput.additionalContext,
  });

const delivers = (output: string, body: string): boolean => {
  const context = contextOf(output);
  return (
    Str.includes(`<skill-refresh name="${SKILL}"`)(context) &&
    Str.includes(pipe(body, Str.split("\n"), Arr.lastNonEmpty))(context)
  );
};

layer(nodeServices)("skill-refresh.ts: the hook command Claude Code runs", (test) => {
  test.effect(
    "puts a skill back after a compaction that did not reattach it, once",
    () =>
      Effect.gen(function* compactedAway() {
        const place = yield* placed();
        yield* release(place, INSTALLED_GENERATION, BODY);
        const dir = skillDir(place, INSTALLED_GENERATION);
        yield* write(place, [called("a"), loaded("a", dir, BODY), boundary([])]);

        const first = yield* refreshed(place, {});
        const second = yield* refreshed(place, {});

        expect(delivers(first, BODY)).toBe(true);
        expect(Str.includes(`${dir}/scripts`)(contextOf(first))).toBe(true);
        expect(delivers(second, BODY)).toBe(false);
      }),
    TIMEOUT,
  );
});

layer(nodeServices)("skill-refresh.ts: a skill whose text holds tags", (test) => {
  test.effect(
    "puts it back once when the transcript shows the text it injected",
    () =>
      Effect.gen(function* taggedText() {
        const place = yield* placed();
        yield* release(place, INSTALLED_GENERATION, TAGGED_BODY);
        const dir = skillDir(place, INSTALLED_GENERATION);
        yield* write(place, [called("a"), loaded("a", dir, TAGGED_BODY), boundary([])]);

        const first = yield* refreshed(place, {});
        yield* write(place, [injected(contextOf(first))]);
        const second = yield* refreshed(place, {});

        expect(delivers(first, TAGGED_BODY)).toBe(true);
        expect(contextOf(second)).toBe("");
      }),
    TIMEOUT,
  );

  test.effect(
    "reads every skill of one injection when a new store rereads the transcript",
    () =>
      Effect.gen(function* rereadTranscript() {
        const place = yield* placed();
        yield* release(place, INSTALLED_GENERATION, TAGGED_BODY);
        const dir = skillDir(place, INSTALLED_GENERATION);
        const other = yield* releasedOther(place, TAGGED_BODY);
        yield* write(place, [
          called("a"),
          loaded("a", dir, TAGGED_BODY),
          called("b"),
          loaded("b", other, TAGGED_BODY),
          boundary([]),
        ]);

        const first = yield* refreshed(place, {});
        yield* write(place, [injected(contextOf(first))]);
        const second = yield* refreshed({ ...place, data: `${place.data}-new` }, {});

        expect([
          Str.includes(`${other}\n`)(contextOf(first)),
          Str.includes(`${dir}\n`)(contextOf(first)),
          contextOf(second),
        ]).toStrictEqual([true, true, ""]);
      }),
    TIMEOUT,
  );
});

layer(nodeServices)("skill-refresh.ts: what a compaction kept", (test) => {
  test.effect(
    "stays silent when the compaction reattached the same text",
    () =>
      Effect.gen(function* reattachedByClaudeCode() {
        const place = yield* placed();
        yield* release(place, INSTALLED_GENERATION, BODY);
        const dir = skillDir(place, INSTALLED_GENERATION);
        yield* write(place, [
          called("a"),
          loaded("a", dir, BODY),
          boundary([]),
          reattached(dir, BODY),
        ]);

        const output = yield* refreshed(place, {});

        expect(delivers(output, BODY)).toBe(false);
      }),
    TIMEOUT,
  );

  test.effect(
    "stays silent when the compaction kept the message that delivered the skill",
    () =>
      Effect.gen(function* keptByCompaction() {
        const place = yield* placed();
        yield* release(place, INSTALLED_GENERATION, BODY);
        yield* write(place, [
          called("a"),
          loaded("a", skillDir(place, INSTALLED_GENERATION), BODY),
          boundary(["meta-a"]),
        ]);

        const output = yield* refreshed(place, {});

        expect(delivers(output, BODY)).toBe(false);
      }),
    TIMEOUT,
  );
});

layer(nodeServices)("skill-refresh.ts: a new version of a plugin", (test) => {
  test.effect(
    "delivers the new text when a new generation of the plugin changes the skill",
    () =>
      Effect.gen(function* updated() {
        const place = yield* placed();
        yield* release(place, INSTALLED_GENERATION, BODY);
        yield* write(place, [
          called("a"),
          loaded("a", skillDir(place, INSTALLED_GENERATION), BODY),
        ]);
        const before = yield* refreshed(place, {});
        yield* release(place, SECOND_GENERATION, NEW_BODY);

        const after = yield* refreshed(place, {});

        expect(delivers(before, BODY)).toBe(false);
        expect(delivers(after, NEW_BODY)).toBe(true);
        expect(Str.includes(skillDir(place, SECOND_GENERATION))(contextOf(after))).toBe(true);
      }),
    TIMEOUT,
  );

  test.effect(
    "stays silent when a new generation carries the same text in another folder",
    () =>
      Effect.gen(function* moved() {
        const place = yield* placed();
        yield* release(place, INSTALLED_GENERATION, BODY);
        yield* write(place, [
          called("a"),
          loaded("a", skillDir(place, INSTALLED_GENERATION), BODY),
        ]);
        yield* release(place, SECOND_GENERATION, BODY);

        const output = yield* refreshed(place, {});

        expect(delivers(output, BODY)).toBe(false);
      }),
    TIMEOUT,
  );
});

layer(nodeServices)("skill-refresh.ts: what the hook leaves out", (test) => {
  test.effect(
    "asks once to call a skill too long for one hook again",
    () =>
      Effect.gen(function* tooLong() {
        const place = yield* placed();
        const long = `# rule\n\n${Str.repeat(LONG_REPEAT)(LONG_LINE)}`;
        yield* release(place, INSTALLED_GENERATION, long);
        yield* write(place, [
          called("a"),
          loaded("a", skillDir(place, INSTALLED_GENERATION), long),
          boundary([]),
        ]);

        const first = yield* refreshed(place, {});
        const second = yield* refreshed(place, {});

        expect([Str.includes(ASK)(first), Str.includes(ASK)(second)]).toStrictEqual([true, false]);
        expect(Str.includes(`\`${SKILL}\``)(first)).toBe(true);
      }),
    TIMEOUT,
  );

  test.effect(
    "leaves a subagent alone",
    () =>
      Effect.gen(function* subagent() {
        const place = yield* placed();
        yield* release(place, INSTALLED_GENERATION, BODY);
        yield* write(place, [
          called("a"),
          loaded("a", skillDir(place, INSTALLED_GENERATION), BODY),
          boundary([]),
        ]);

        const output = yield* refreshed(place, { agent_id: "agent-1" });

        expect(delivers(output, BODY)).toBe(false);
      }),
    TIMEOUT,
  );
});
