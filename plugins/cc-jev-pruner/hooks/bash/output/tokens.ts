import { estimateTokens } from "../../vendor/_r_masseater/agent-effect-plugins-kit/history.js";
import { Option, String as Str } from "../../vendor/effect.js";

/** @hime5 cc-jev-pruner.hooks-tokens.digits-per-token */
const DIGITS_PER_TOKEN = 2;
/** @hime5 cc-jev-pruner.hooks-tokens.chars-per-token */
const CHARS_PER_TOKEN = 4;
/** @hime5 cc-jev-pruner.hooks-tokens.absent-amount */
const ABSENT_AMOUNT = 0;
/** @hime5 cc-jev-pruner.hooks-tokens.digit */
const DIGIT = /[0-9]/gu;

const digitsIn = (text: string): number =>
  Option.match(Str.match(DIGIT)(text), {
    onNone: () => ABSENT_AMOUNT,
    onSome: (found) => found.length,
  });

export const estimateStateTokens = (text: string): number =>
  Math.max(
    estimateTokens(text) + digitsIn(text) / DIGITS_PER_TOKEN,
    Str.length(text) / CHARS_PER_TOKEN,
  );
