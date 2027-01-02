import { Array as Arr, Option, Predicate, pipe } from "effect";

import { claudeCallsOf, profileOf } from "#/agent-plugins/index.ts";
import type { PortableEvent, PortableInput, PortableOutput } from "#/agent-plugins/index.ts";
import { PERMISSION_DECISION } from "#/claude/index.ts";
import type { HookEvent, HookOutput } from "#/claude/index.ts";

import { contextOf, isBlocking, nonEmpty, reasonOf, specificField } from "./answer-fields.ts";

/** @hime5 agent-effect-plugins.agent-plugins.fields-type */
type Fields = Readonly<Record<string, unknown>>;

/** @hime5 agent-effect-plugins.agent-plugins.any-output */
type AnyOutput = HookOutput<HookEvent>;

/** @hime5 agent-effect-plugins.agent-plugins.answer */
type Answer = (output: AnyOutput, input: PortableInput) => Option.Option<PortableOutput>;

/** @hime5 agent-effect-plugins.agent-plugins.unexplained */
const UNEXPLAINED = "A hook of a plugin stopped this without giving a reason.";

/** @hime5 agent-effect-plugins.agent-plugins.context-separator */
const CONTEXT_SEPARATOR = "\n\n";

const responseOf = (input: PortableInput): unknown =>
  pipe(
    profileOf(input),
    Option.flatMapNullishOr(({ result }) => result),
    Option.getOrElse(() => input.tool_result),
  );

/** @hime5 agent-effect-plugins.agent-plugins.fields-of */
type FieldsOf = (input: PortableInput, accepts: Predicate.Predicate<string>) => readonly Fields[];

const toolCallsOf: FieldsOf = (input, accepts) =>
  pipe(
    claudeCallsOf(input, accepts),
    Arr.map((call) => ({ ...call, tool_use_id: input.tool_use_id ?? "" })),
  );

/** @hime5 agent-effect-plugins.agent-plugins.fields */
const FIELDS: Readonly<Record<PortableEvent, FieldsOf>> = {
  SessionStart: () => [{ source: "startup" }],
  UserPromptSubmit: (input) => [{ prompt: input.prompt ?? "" }],
  Stop: (input) => [{ stop_hook_active: input.continuation_active ?? false }],
  PreToolUse: toolCallsOf,
  PostToolUse: (input, accepts) =>
    pipe(
      toolCallsOf(input, accepts),
      Arr.map((call) => ({ ...call, tool_response: responseOf(input) })),
    ),
};

export const claudeInputsOf: FieldsOf = (input, accepts) =>
  pipe(
    FIELDS[input.hook_event_name](input, accepts),
    Arr.map((fields) => ({
      session_id: input.session_id,
      transcript_path: "",
      cwd: input.cwd,
      hook_event_name: input.hook_event_name,
      ...fields,
    })),
  );

const explained = (reason: Option.Option<string>): string =>
  pipe(
    nonEmpty(reason),
    Option.getOrElse(() => UNEXPLAINED),
  );

const explainedBy = (output: AnyOutput): string => explained(Option.some(reasonOf(output)));

const added = (text: string): PortableOutput => ({ additional_context: text });

const joined = (texts: readonly string[]): Option.Option<PortableOutput> =>
  pipe(
    Option.liftPredicate(texts, Arr.isReadonlyArrayNonEmpty),
    Option.map(Arr.join(CONTEXT_SEPARATOR)),
    Option.map(added),
  );

const contextAnswer: Answer = (output) => Option.map(contextOf(output), added);

const permissionAnswer: Answer = (output) => {
  const decision = Option.getOrElse(specificField(output, "permissionDecision"), () => "");
  if (decision === "deny" || output.decision === "block") {
    const reason = Option.firstSomeOf([
      nonEmpty(specificField(output, "permissionDecisionReason")),
      Option.some(reasonOf(output)),
    ]);
    return Option.some({ decision: "deny", reason: explained(reason) });
  }
  return pipe(
    Option.liftPredicate(output, () => decision === "allow"),
    Option.filter(
      ({ hookSpecificOutput: specific }) => !Predicate.hasProperty(specific, "updatedInput"),
    ),
    Option.map((): PortableOutput => ({ decision: "allow" })),
  );
};

const promptAnswer: Answer = (output, input) => {
  if (isBlocking(output)) {
    return Option.some({ decision: "deny", reason: explainedBy(output) });
  }
  return contextAnswer(output, input);
};

const blockReasonOf = (output: AnyOutput): Option.Option<string> =>
  pipe(
    Option.liftPredicate(output, ({ decision }) => decision === "block"),
    Option.map(explainedBy),
  );

const resultAnswer: Answer = (output) =>
  joined(Arr.getSomes([contextOf(output), blockReasonOf(output)]));

const stopAnswer: Answer = (output, input) =>
  pipe(
    blockReasonOf(output),
    Option.filter(() => input.continuation_active !== true),
    Option.map((reason): PortableOutput => ({ decision: PERMISSION_DECISION.continue, reason })),
  );

/** @hime5 agent-effect-plugins.agent-plugins.answers */
const ANSWERS: Readonly<Record<PortableEvent, Answer>> = {
  SessionStart: contextAnswer,
  UserPromptSubmit: promptAnswer,
  PreToolUse: permissionAnswer,
  PostToolUse: resultAnswer,
  Stop: stopAnswer,
};

export const portableOutputOf = (
  input: PortableInput,
  output: AnyOutput,
): Option.Option<PortableOutput> => ANSWERS[input.hook_event_name](output, input);

const contextIn = (output: PortableOutput): Option.Option<string> => {
  if ("additional_context" in output) {
    return Option.some(output.additional_context);
  }
  return Option.none();
};

export const combinedAnswer = (
  answers: readonly Option.Option<PortableOutput>[],
): Option.Option<PortableOutput> => {
  const given = Arr.getSomes(answers);
  const contexts = pipe(given, Arr.map(contextIn), Arr.getSomes);
  return Option.firstSomeOf([
    Arr.findFirst(given, (output) => "reason" in output),
    joined(contexts),
    pipe(
      Option.liftPredicate(given, ({ length }) => length === answers.length),
      Option.flatMap(Arr.head),
    ),
  ]);
};
