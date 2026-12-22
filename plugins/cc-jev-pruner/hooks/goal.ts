import { resultsOf } from "./compaction-types.js";
import type { Message } from "./compaction-types.js";
import { Array as Arr, String as Str, pipe } from "./vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-goal.messages */
const MESSAGES = 3;
/** @hime5 cc-jev-pruner.hooks-goal.message-chars */
const MESSAGE_CHARS = 500;

type Spoken = Pick<Message, "role" | "text" | "toolResults">;

const isPrompt = (message: Spoken): boolean =>
  message.role === "user" &&
  Str.isNonEmpty(Str.trim(message.text)) &&
  Arr.isReadonlyArrayEmpty(resultsOf(message));

export const goalFromMessages = (messages: readonly Spoken[]): string =>
  pipe(
    messages,
    Arr.filter((message) => isPrompt(message)),
    Arr.takeRight(MESSAGES),
    Arr.map(({ text }) => Str.takeLeft(MESSAGE_CHARS)(text)),
    Arr.join("\n"),
  );
