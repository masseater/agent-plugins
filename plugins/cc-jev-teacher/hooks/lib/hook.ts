import { defineHook, deny } from "@r_masseater/agent-effect-plugins";
import { Effect, Option, Schema, String as Str } from "effect";
import type { Config, FileSystem, Path } from "effect";
import type { HttpClient } from "effect/http";
import type { ChildProcessSpawner } from "effect/process";

import { jevOf } from "./jev.ts";
import type { Jev } from "./jev.ts";
import { stringOf } from "./transcript-entry.ts";
import type { Fields } from "./transcript-entry.ts";

type Triggers = Parameters<typeof defineHook>[0]["on"];

type Hook<On extends Triggers, Failure, Requirements> = ReturnType<
  typeof defineHook<On, Failure, Requirements>
>;

type InputOf<On extends Triggers> = Parameters<Hook<On, never, never>["run"]>[0];

/** @hime5 cc-jev-teacher.hooks-lib-hook.pre-tool-use */
type PreToolUse = InputOf<{ PreToolUse: { matcher: string } }>;

/** @hime5 cc-jev-teacher.hooks-lib-hook.post-tool-use */
type PostToolUse = InputOf<{ PostToolUse: { matcher: string } }>;

/** @hime5 cc-jev-teacher.hooks-lib-hook.tool-use */
export type ToolUse = PreToolUse | PostToolUse;

/** @hime5 cc-jev-teacher.hooks-lib-hook.stop-use */
export type StopUse = InputOf<{ Stop: Readonly<{ matcher?: string }> }>;

export interface Teaching<Input> {
  readonly input: Input;
  readonly jev: Jev;
}

/**
 * @hime5 cc-jev-teacher.hooks-lib-hook.services
 * @internal
 */
export type Services =
  | FileSystem.FileSystem
  | HttpClient.HttpClient
  | Path.Path
  | ChildProcessSpawner.ChildProcessSpawner;

/** @internal */
export type Teach<Input, Failure> = (
  teaching: Teaching<Input>,
) => Effect.Effect<Option.Option<string>, Failure, Services>;

/** @internal */
export const withTranscript =
  <Input extends Readonly<{ transcript_path: string }>, Failure>(
    run: Teach<Input, Failure>,
  ): Teach<Input, Failure> =>
  (teaching) => {
    if (Str.isEmpty(teaching.input.transcript_path)) {
      return Effect.succeedNone;
    }
    return run(teaching);
  };

const asFields = Schema.decodeUnknownOption(Schema.Record(Schema.String, Schema.Unknown));

export const toolFields = (input: ToolUse): Fields =>
  Option.getOrElse(asFields(input.tool_input), (): Fields => ({}));

export const toolField = (input: ToolUse, key: string): string => stringOf(toolFields(input), key);

const taught = <Input extends Readonly<{ session_id: string }>, Failure>(
  hook: string,
  input: Input,
  run: Teach<Input, Failure>,
): Effect.Effect<Option.Option<string>, Failure | Config.ConfigError, Services> =>
  Effect.gen(function* teacher() {
    const jev = yield* jevOf(hook, input.session_id);
    if (Option.isNone(jev)) {
      return Option.none();
    }
    return yield* run({ input, jev: jev.value });
  });

/** @hime5 cc-jev-teacher.hooks-lib-hook.answer */
type Answer = Effect.Success<
  ReturnType<Hook<{ PreToolUse: { matcher: string } }, never, never>["run"]>
>;

const denied = (reason: Option.Option<string>): Answer =>
  Option.match(reason, { onNone: (): Answer => ({}), onSome: deny });

/** @hime5 cc-jev-teacher.hooks-lib-hook.sent-back */
interface SentBack {
  readonly decision?: "block";
  readonly reason?: string;
}

const sentBack = (found: Option.Option<string>): SentBack =>
  Option.match(found, {
    onNone: (): SentBack => ({}),
    onSome: (reason): SentBack => ({ decision: "block", reason }),
  });

/**
 * @hime5 cc-jev-teacher.hooks-lib-hook.where
 * @internal
 */
export type Where = Readonly<{ entry: string; matcher: string }>;

/** @internal */
export const preToolTeacher = <Failure>(
  hook: string,
  { entry, matcher }: Where,
  run: Teach<PreToolUse, Failure>,
): Hook<{ PreToolUse: { matcher: string } }, Failure | Config.ConfigError, Services> =>
  defineHook({
    entry,
    on: { PreToolUse: { matcher } },
    run: (input) => Effect.map(taught(hook, input, run), denied),
  });

/** @internal */
export const postToolTeacher = <Failure>(
  hook: string,
  { entry, matcher }: Where,
  run: Teach<PostToolUse, Failure>,
): Hook<{ PostToolUse: { matcher: string } }, Failure | Config.ConfigError, Services> =>
  defineHook({
    entry,
    on: { PostToolUse: { matcher } },
    run: (input) => Effect.map(taught(hook, input, run), sentBack),
  });

/** @internal */
export const stopTeacher = <Failure>(
  hook: string,
  entry: string,
  run: Teach<StopUse, Failure>,
): Hook<{ Stop: Readonly<{ matcher?: string }> }, Failure | Config.ConfigError, Services> =>
  defineHook({
    entry,
    on: { Stop: {} },
    run: (input) => Effect.map(taught(hook, input, run), sentBack),
  });
