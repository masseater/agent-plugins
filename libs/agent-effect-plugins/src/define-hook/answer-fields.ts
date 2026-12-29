import { Option, Predicate, String as Str, pipe } from "effect";

import type { HookEvent, HookOutput } from "#/claude/index.ts";

/** @hime5 agent-effect-plugins.answer-fields.any-output */
type AnyOutput = HookOutput<HookEvent>;

export const nonEmpty = (text: Option.Option<string>): Option.Option<string> =>
  pipe(text, Option.filter(Str.isNonEmpty));

export const specificField = (output: AnyOutput, key: string): Option.Option<string> =>
  pipe(
    Option.fromUndefinedOr(output.hookSpecificOutput),
    Option.filter(Predicate.hasProperty(key)),
    Option.map((specific) => specific[key]),
    Option.filter(Predicate.isString),
  );

export const contextOf = (output: AnyOutput): Option.Option<string> =>
  nonEmpty(specificField(output, "additionalContext"));

export const reasonOf = (output: AnyOutput): string => output.reason ?? output.stopReason ?? "";

export const isBlocking = (output: AnyOutput): boolean =>
  output.decision === "block" || output.continue === false;
