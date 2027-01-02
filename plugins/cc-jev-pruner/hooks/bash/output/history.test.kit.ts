import { jsonText } from "../../request.js";
import { Array as Arr, Effect, Option, Schema, String as Str, pipe } from "../../vendor/effect.js";
import type { ConversationMessage, OutputHistoryCall, OutputHistoryEntry } from "./history.js";

/** @hime5 cc-jev-pruner.hooks-history-test-kit.result-position */
export const RESULT_POSITION = 2;
/** @hime5 cc-jev-pruner.hooks-history-test-kit.follow-up-position */
export const FOLLOW_UP_POSITION = 3;

export const message = (
  role: ConversationMessage["role"],
  text: string,
  extra: Partial<ConversationMessage> = {},
): ConversationMessage => ({ role, text, toolUses: [], ...extra });

export const run = Effect.runPromise;

export const entryAt = (
  entries: readonly OutputHistoryEntry[],
  index: number,
): Option.Option<OutputHistoryEntry> => pipe(entries, Arr.get(index));

export const callOf = (
  entry: Option.Option<OutputHistoryEntry>,
): Option.Option<OutputHistoryCall> =>
  pipe(
    entry,
    Option.flatMap((found) => Arr.head(found.tool_calls ?? [])),
  );

export const callResult = (entry: Option.Option<OutputHistoryEntry>): string =>
  pipe(
    callOf(entry),
    Option.map((call) => call.result),
    Option.getOrElse(() => ""),
  );

export const callInput = (entry: Option.Option<OutputHistoryEntry>): string =>
  pipe(
    callOf(entry),
    Option.map((call) => call.input),
    Option.getOrElse(() => ""),
  );

export const resultOf = (entry: Option.Option<OutputHistoryEntry>): string =>
  pipe(
    entry,
    Option.flatMap((found) => Arr.head(found.tool_results ?? [])),
    Option.map((result) => result.result),
    Option.getOrElse(() => ""),
  );

/** @hime5 cc-jev-pruner.hooks-history-test-kit.lines */
const LINES = 200;
/** @hime5 cc-jev-pruner.hooks-history-test-kit.words */
const WORDS = 55;

/** @hime5 cc-jev-pruner.hooks-history-test-kit.output */
export const OUTPUT = Arr.join(
  Arr.makeBy(LINES, (index) => `module ${String(index)}: ${Str.repeat(WORDS)("cache ")}`),
  "\n",
);

/** @hime5 cc-jev-pruner.hooks-history-test-kit.with-history */
const WithHistory = Schema.Struct({ history: Schema.Unknown });
const decodeHistory = Schema.decodeUnknownOption(WithHistory);

export const historyTextOf = (state: object): string =>
  pipe(
    decodeHistory(state),
    Option.map((found) => jsonText(found.history)),
    Option.getOrThrow,
  );
