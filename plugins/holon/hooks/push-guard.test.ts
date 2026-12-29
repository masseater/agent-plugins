import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { Array as Arr, Effect, Layer, Option, Schema, pipe } from "effect";
import { KeyValueStore } from "effect/persistence";
import { TestClock } from "effect/testing";

import { pushGuard } from "./push-guard.ts";

type Input = Parameters<typeof pushGuard.run>[0];

/** @hime5 holon-plugin.hooks.push-guard-test.common */
const COMMON = { session_id: "s", transcript_path: "/t.jsonl", cwd: "/repo" };

/** @hime5 holon-plugin.hooks.push-guard-test.prompted */
const PROMPTED: Input = { ...COMMON, hook_event_name: "UserPromptSubmit", prompt: "go on" };

/** @hime5 holon-plugin.hooks.push-guard-test.request */
const REQUEST = 41;

/** @hime5 holon-plugin.hooks.push-guard-test.attempt */
const ATTEMPT = 2;

/** @hime5 holon-plugin.hooks.push-guard-test.refusal */
const REFUSAL = `Request ${REQUEST} is working. "muse" holds it as attempt 3. You no longer hold it as attempt ${ATTEMPT}. Stop here: do not push, publish or change anything more for it.`;

const bash = (command: string): Input => ({
  ...COMMON,
  hook_event_name: "PreToolUse",
  tool_name: "Bash",
  tool_input: { command, description: command },
  tool_use_id: "t",
});

const answered = (tool: string, input: object, response: unknown): Input => ({
  ...COMMON,
  hook_event_name: "PostToolUse",
  tool_name: `mcp__${tool}`,
  tool_input: { ...input },
  tool_use_id: "t",
  tool_response: response,
});

const refused = (tool: string, input: object, error: string): Input => ({
  ...COMMON,
  hook_event_name: "PostToolUseFailure",
  tool_name: `mcp__${tool}`,
  tool_input: { ...input },
  tool_use_id: "t",
  error,
});

const textOf = (text: string): readonly object[] => [{ type: "text", text }];

/** @hime5 holon-plugin.hooks.push-guard-test.taken */
const TAKEN = `{"request":{"id":${REQUEST},"attempt":${ATTEMPT},"state":"working","text":"Fix it"},"next":"Report it."}`;

/** @hime5 holon-plugin.hooks.push-guard-test.take */
const TAKE = answered("holon__take_request", { as: "claude", id: REQUEST }, textOf(TAKEN));

const reportOf = (state: string): object => ({
  as: "claude",
  id: REQUEST,
  attempt: ATTEMPT,
  state,
  text: "Pushing",
});

const report = (state: string): Input =>
  answered(
    "portal__holon_report_request",
    reportOf(state),
    textOf(`{"id":${REQUEST},"role":"maker","state":"${state}","next":"Go on."}`),
  );

/** @hime5 holon-plugin.hooks.push-guard-test.push */
const PUSH = bash("cd app && git -C . push -u origin work");

/** @hime5 holon-plugin.hooks.push-guard-test.services */
const services = Layer.mergeAll(nodeServices, KeyValueStore.layerMemory);

/** @hime5 holon-plugin.hooks.push-guard-test.denial */
const Denial = Schema.Struct({
  permissionDecision: Schema.Literal("deny"),
  permissionDecisionReason: Schema.String,
});

const denialIn = Schema.decodeUnknownOption(Schema.Struct({ hookSpecificOutput: Denial }));

const reasonAfter = Effect.fn(function* reasonAfter(...inputs: readonly Input[]) {
  const answers = yield* Effect.forEach(inputs, (input) => pushGuard.run(input), {
    concurrency: 1,
  });
  return pipe(
    Arr.last(answers),
    Option.flatMap(denialIn),
    Option.map((answer) => answer.hookSpecificOutput.permissionDecisionReason),
    Option.getOrElse(() => ""),
  );
});

layer(services)("a session without a request", (it) => {
  it.effect("pushes freely", () =>
    Effect.gen(function* free() {
      const reason = yield* reasonAfter(PUSH);

      expect(reason).toBe("");
    }),
  );
});

layer(services)("a request that was just taken", (it) => {
  it.effect("pushes, until ten minutes pass without a report", () =>
    Effect.gen(function* stale() {
      const fresh = yield* reasonAfter(TAKE, PUSH);
      yield* TestClock.adjust("11 minutes");
      const other = yield* reasonAfter(bash('git commit -m "push" && git stash push'));
      const late = yield* reasonAfter(PUSH);
      const reported = yield* reasonAfter(report("working"), PUSH);

      expect([fresh, other, reported]).toStrictEqual(["", "", ""]);
      expect(late).toContain(`request ${REQUEST} (attempt ${ATTEMPT})`);
    }),
  );
});

layer(services)("a request that was reported as done", (it) => {
  it.effect("no longer stops a push", () =>
    Effect.gen(function* done() {
      yield* reasonAfter(TAKE, report("done"));
      yield* TestClock.adjust("1 day");

      const reason = yield* reasonAfter(PUSH);

      expect(reason).toBe("");
    }),
  );
});

layer(services)("a request that another member took over", (it) => {
  it.effect("stops every push until the next prompt", () =>
    Effect.gen(function* lost() {
      const refusal = refused("holon__report_request", reportOf("working"), REFUSAL);
      const denied = yield* reasonAfter(TAKE, refusal, PUSH);
      const later = yield* reasonAfter(PROMPTED, PUSH);

      expect(denied).toContain("you no longer hold");
      expect(later).toBe("");
    }),
  );
});

layer(services)("a server that does not answer", (it) => {
  it.effect("does not keep a push back", () =>
    Effect.gen(function* down() {
      yield* reasonAfter(TAKE);
      yield* TestClock.adjust("1 hour");
      const failure = refused("holon__report_request", reportOf("done"), "fetch failed");

      const reason = yield* reasonAfter(failure, PUSH);

      expect(reason).toBe("");
    }),
  );
});

layer(services)("tools called from code", (it) => {
  it.effect("are read from what the code returned", () =>
    Effect.gen(function* fromCode() {
      const code = { code: "async () => callTool()" };
      const tool = "portal__portal_codemode_execute";
      yield* reasonAfter(answered(tool, code, textOf(`{"result":${TAKEN}}`)));
      yield* TestClock.adjust("11 minutes");
      const late = yield* reasonAfter(PUSH);
      const lost = yield* reasonAfter(answered(tool, code, textOf(REFUSAL)), PUSH);

      expect(late).toContain("Call report_request");
      expect(lost).toContain("you no longer hold");
    }),
  );
});

layer(services)("a client that hands the hook no answers", (it) => {
  it.effect("learns the request from the report itself", () =>
    Effect.gen(function* withoutAnswers() {
      yield* reasonAfter(answered("holon__report_request", reportOf("working"), {}));
      yield* TestClock.adjust("11 minutes");
      const late = yield* reasonAfter(PUSH);
      const refusal = answered("holon__report_request", reportOf("working"), { error: REFUSAL });
      const lost = yield* reasonAfter(refusal, PUSH);

      expect(late).toContain("Call report_request");
      expect(lost).toContain("you no longer hold");
    }),
  );
});
