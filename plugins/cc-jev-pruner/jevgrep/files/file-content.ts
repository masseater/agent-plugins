import { Number as Num } from "effect";

/** @hime5 cc-jev-pruner.jevgrep-eligibility.max-file-bytes */
export const MAX_FILE_BYTES = 16_777_216;

/** @hime5 cc-jev-pruner.jevgrep-eligibility.backspace */
const BACKSPACE = 8;
/** @hime5 cc-jev-pruner.jevgrep-eligibility.vertical-tab */
const VERTICAL_TAB = 11;
/** @hime5 cc-jev-pruner.jevgrep-eligibility.shift-out */
const SHIFT_OUT = 14;
/** @hime5 cc-jev-pruner.jevgrep-eligibility.unit-separator */
const UNIT_SEPARATOR = 31;
/** @hime5 cc-jev-pruner.jevgrep-eligibility.delete */
const DELETE = 127;

const isControl = (byte: number): boolean =>
  byte <= BACKSPACE ||
  byte === VERTICAL_TAB ||
  Num.between(byte, { minimum: SHIFT_OUT, maximum: UNIT_SEPARATOR }) ||
  byte === DELETE;
/** @hime5 cc-jev-pruner.jevgrep-eligibility.private-key */
export const PRIVATE_KEY = /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/u;

export const looksBinary = (bytes: Uint8Array): boolean => {
  for (const byte of bytes) {
    if (isControl(byte)) {
      return true;
    }
  }
  return false;
};
