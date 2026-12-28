import { formatDateTime } from "@r_masseater/plover";
import { DateTime, String as Str } from "effect";

import { messages } from "#/messages.ts";
import type { LocalizedText } from "#/messages.ts";

/** @stability experimental */
export const stamp = (at: string, timeZone: string): LocalizedText =>
  formatDateTime(DateTime.makeUnsafe(at), { timeZone, dateStyle: "short", timeStyle: "short" });

/** @stability experimental */
export const signedStamp = (name: string, at: string, timeZone: string): LocalizedText => {
  const when = stamp(at, timeZone);
  if (Str.isEmpty(name)) {
    return when;
  }
  return messages.text("decidedBy", { name, when });
};
