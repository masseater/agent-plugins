import { start } from "@r_masseater/node-repo/command";
import { Effect, Option, Schema, flow, pipe } from "effect";
import type { Layer, Stdio } from "effect";
import { Argument, Command } from "effect/cli";

import { isPortableInput } from "#/agent-plugins/index.ts";
import { isAntigravityInput } from "#/antigravity/index.ts";
import { HookOutputSchema } from "#/claude/index.ts";
import type { Hook, HookEvent, HookInput, Triggers } from "#/claude/index.ts";

import { readInput, writeAnswer } from "./hook-io.ts";
import { answerOf, eventCallOf, inputSchemaOf, isFor } from "./hook-triggers.ts";
import { handlePortable } from "./run-agent-plugins.ts";
import { handleAntigravity } from "./run-antigravity.ts";

type Started = Awaited<Parameters<typeof start>[1]>["command"];

/** @hime5 agent-effect-plugins.run-hook.platform */
type Platform = Command.Services<Started>;

/** @hime5 agent-effect-plugins.run-hook.silent-answer */
const SILENT = "{}";

const encodeAnswer = Schema.encodeEffect(Schema.fromJsonString(HookOutputSchema));

const isClaudeInput = Schema.is(Schema.Struct({ hook_event_name: Schema.String }));

const taggedError = Schema.TaggedError;

export class ToolNotListed extends taggedError<ToolNotListed, { readonly brand: unique symbol }>()(
  "ToolNotListed",
  { event: Schema.String, tool: Schema.String },
) {}

const notListed = (input: HookInput<HookEvent>): ToolNotListed =>
  ToolNotListed.make({
    event: input.hook_event_name,
    tool: pipe(
      eventCallOf(input),
      Option.flatMapNullishOr(({ tool_name: tool }) => tool),
      Option.getOrElse(() => ""),
    ),
  });

const handleClaude = Effect.fn(function* handleClaude<On extends Triggers, Failure, Requirements>(
  hook: Hook<On, Failure, Requirements>,
  raw: unknown,
): Effect.fn.Return<
  void,
  Failure | Schema.SchemaError | ToolNotListed,
  Requirements | Stdio.Stdio
> {
  const decoded = yield* Schema.decodeUnknownEffect(inputSchemaOf(hook.on))(raw);
  const input = yield* Effect.filterOrFail(Effect.succeed(decoded), isFor(hook.on), notListed);
  const output = yield* hook.run(input);
  const text = yield* encodeAnswer(answerOf(output)).pipe(Effect.orDie);
  if (text === SILENT) {
    return;
  }
  yield* writeAnswer(text);
});

/** @internal */
export const handleHook = Effect.fn(function* handleHook<
  On extends Triggers,
  Failure,
  Requirements,
>(
  hook: Hook<On, Failure, Requirements>,
): Effect.fn.Return<
  void,
  Failure | Schema.SchemaError | ToolNotListed,
  Requirements | Stdio.Stdio
> {
  const raw = yield* readInput;
  if (isAntigravityInput(raw) && !isClaudeInput(raw)) {
    return yield* handleAntigravity(hook, raw);
  }
  if (isPortableInput(raw)) {
    return yield* handlePortable(hook, raw);
  }
  return yield* handleClaude(hook, raw);
});

/** @hime5 agent-effect-plugins.run-hook.unversioned */
const UNVERSIONED = { version: "0.0.0" };

/** @hime5 agent-effect-plugins.run-hook.launch-words */
const launchWords = { words: Argument.String("word").pipe(Argument.variadic()) };

/** @stability unstable */
export const runHook = flow(
  <On extends Triggers, Failure>(hook: Hook<On, Failure, Platform>, serviceName: string) =>
    Command.make(serviceName, launchWords, () => handleHook(hook)),
  (command) => {
    start(UNVERSIONED, { command });
  },
);

/** @stability unstable */
export const runHookWithServices = flow(
  <On extends Triggers, Failure, Provided, LayerFailure>(
    hook: Hook<On, Failure, Platform | Provided>,
    {
      serviceName,
      services,
    }: Readonly<{
      serviceName: string;
      services: Layer.Layer<Provided, LayerFailure, Platform>;
    }>,
  ) =>
    Command.make(serviceName, launchWords, () => handleHook(hook)).pipe(Command.provide(services)),
  (command) => {
    start(UNVERSIONED, { command });
  },
);
