import { describe, expect, it } from "@effect/vitest";
import { Option } from "effect";

import { score } from "./live-score.ts";
import type { LiveCase, Step, Trace } from "./live-score.ts";
import { mutates, readsOf, traceOf } from "./live-trace.ts";

/** @hime5 cogload.skill-reach.live-score.test.read-turn */
const READ_TURN = 1;
/** @hime5 cogload.skill-reach.live-score.test.cost */
const COST = 0.25;
/** @hime5 cogload.skill-reach.live-score.test.unmeasured */
const UNMEASURED = 0;
/** @hime5 cogload.skill-reach.live-score.test.denied-calls */
const DENIED_CALLS = 1;

/** @hime5 cogload.skill-reach.live-score.test.elapsed-millis */
const ELAPSED_MILLIS = 1;

/** @hime5 cogload.skill-reach.live-score.test.input-tokens */
const INPUT_TOKENS = 1;
/** @hime5 cogload.skill-reach.live-score.test.turn-count */
const TURN_COUNT = 2;

/** @hime5 cogload.skill-reach.live-score.test.output-tokens */
const OUTPUT_TOKENS = 2;

const step = (tool: string, target: string): Step => ({
  tool,
  target,
  mutates: false,
  denied: false,
  reads: [target],
});

const edit = (target: string): Step => ({
  tool: "Edit",
  target,
  mutates: true,
  denied: true,
  reads: [],
});

const traceWith = (steps: readonly Step[], reply: string, hookText: string): Trace => ({
  id: "case",
  error: "",
  session: "s1",
  steps,
  hooks: [
    { event: "UserPromptSubmit", name: "UserPromptSubmit", outcome: "success", text: hookText },
  ],
  reply,
  usage: {
    turns: TURN_COUNT,
    costUsd: COST,
    durationMs: UNMEASURED,
    inputTokens: UNMEASURED,
    outputTokens: UNMEASURED,
    cacheReadTokens: UNMEASURED,
  },
});

const bugCase: LiveCase = {
  id: "case",
  prompt: "直して",
  expect: [String.raw`usecases/fix-bug\.md`],
};
/** @hime5 cogload.skill-reach.live-score.test.no-titles */
const NO_TITLES = new Map<string, string>();
const control: LiveCase = { id: "control", prompt: "17 × 23", expect: [] };

describe("score", () => {
  it("counts a use case read before the first change and named in the reply", () => {
    const trace = traceWith(
      [step("Skill", "mstyle"), step("Read", "/s/usecases/fix-bug.md"), edit("/a.ts")],
      "fix-bug に沿って直した",
      "- /s/usecases/fix-bug.md: バグを直すときに読む",
    );
    const [expectation] = score(bugCase, trace, NO_TITLES).expectations;

    expect(expectation).toStrictEqual({
      pattern: String.raw`usecases/fix-bug\.md`,
      suggested: true,
      readAt: Option.some(READ_TURN),
      beforeAction: true,
      named: true,
    });
  });

  it("does not count a use case read after the first change", () => {
    const trace = traceWith([edit("/a.ts"), step("Read", "/s/usecases/fix-bug.md")], "直した", "");
    const result = score(bugCase, trace, NO_TITLES);

    expect(result.expectations).toMatchObject([{ beforeAction: false, suggested: false }]);
    expect(result.denied).toBe(DENIED_CALLS);
  });

  it("counts a reply that names the use case by its title", () => {
    const trace = traceWith([step("Read", "/s/usecases/fix-bug.md")], "バグを直す手順に沿った", "");
    const result = score(bugCase, trace, new Map([["fix-bug", "バグを直す"]]));

    expect(result.expectations).toMatchObject([{ named: true }]);
  });
});

describe("score of a control case", () => {
  it("lists the use cases a control case read", () => {
    const trace = traceWith([step("Read", "/s/usecases/fix-bug.md")], "391", "");
    const result = score(control, trace, NO_TITLES);

    expect(result.control).toBe(true);
    expect(result.docsRead).toStrictEqual(["/s/usecases/fix-bug.md"]);
  });

  it("counts a control case that a hook suggested something for", () => {
    const quiet = score(control, traceWith([], "391", "mstyle スキルを読むこと。"), NO_TITLES);
    const noisy = score(
      control,
      traceWith([], "391", "cogload（関係しそうなスキル）: writing, db\n- writing: 文章"),
      NO_TITLES,
    );

    expect(noisy.suggestions).toStrictEqual(["writing", "db"]);
    expect(quiet.suggestions).toStrictEqual([]);
  });
});

describe("mutates", () => {
  it("treats edits and non-read-only commands as changes", () => {
    expect(mutates("Edit", {})).toBe(true);
    expect(mutates("Bash", { command: "git log --oneline" })).toBe(false);
    expect(mutates("Bash", { command: "git push" })).toBe(true);
    expect(mutates("Bash", { command: "cat a > b" })).toBe(true);
    expect(mutates("Read", { file_path: "/a" })).toBe(false);
    expect(mutates("Bash", { command: "D=/s; cat $D/a.md; ls $D 2>/dev/null | head" })).toBe(false);
  });
});

describe("readsOf", () => {
  it("reads the Markdown paths of a read-only command", () => {
    expect(
      readsOf("Bash", { command: "D=/s; cat $D/usecases/fix-bug.md; tail -3 now.md" }),
    ).toStrictEqual(["$D/usecases/fix-bug.md", "now.md"]);
    expect(readsOf("Bash", { command: "cat a.md > b.md" })).toStrictEqual([]);
  });
});

/** @hime5 cogload.skill-reach.live-score.test.stream */
const STREAM: readonly unknown[] = [
  {
    type: "system",
    subtype: "hook_response",
    hook_event: "UserPromptSubmit",
    hook_name: "UserPromptSubmit",
    outcome: "success",
    output: "",
    stdout: "cogload: mstyle",
  },
  {
    type: "assistant",
    message: {
      content: [
        { type: "text", text: "読む" },
        { type: "tool_use", id: "t1", name: "Skill", input: { skill: "mstyle" } },
        { type: "tool_use", id: "t2", name: "Write", input: { file_path: "/a" } },
      ],
    },
  },
  {
    type: "result",
    session_id: "s1",
    num_turns: TURN_COUNT,
    total_cost_usd: COST,
    duration_ms: ELAPSED_MILLIS,
    result: "終えた",
    usage: { input_tokens: INPUT_TOKENS, output_tokens: OUTPUT_TOKENS },
    permission_denials: [{ tool_use_id: "t2" }],
  },
];

describe("traceOf", () => {
  it("reads the hook context that the transcript keeps as an attachment", () => {
    const trace = traceOf("case", [
      {
        type: "attachment",
        attachment: {
          type: "hook_additional_context",
          hookEvent: "UserPromptSubmit",
          hookName: "UserPromptSubmit",
          content: ["cogload（関係しそうな手順と資料）: /s/usecases/fix-bug.md"],
        },
      },
    ]);

    expect(trace.hooks).toStrictEqual([
      {
        event: "UserPromptSubmit",
        name: "UserPromptSubmit",
        outcome: "success",
        text: "cogload（関係しそうな手順と資料）: /s/usecases/fix-bug.md",
      },
    ]);
  });

  it("collects tool uses, hook outputs, denials and usage from the stream", () => {
    const trace = traceOf("case", STREAM);

    expect(trace.session).toBe("s1");
    expect(trace.steps).toStrictEqual([
      { tool: "Skill", target: "mstyle", mutates: false, denied: false, reads: ["mstyle"] },
      { tool: "Write", target: "/a", mutates: true, denied: true, reads: [] },
    ]);
    expect(trace.hooks).toMatchObject([{ event: "UserPromptSubmit" }]);
    expect(trace.usage.costUsd).toBe(COST);
  });
});
