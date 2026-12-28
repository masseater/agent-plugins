import { Match } from "effect";

import type { ReviewDecision } from "#/contract/index.ts";
import { messages } from "#/messages.ts";
import type { LocalizedText } from "#/messages.ts";

const { text } = messages;

/** @stability experimental */
export const decisionText = (decision: typeof ReviewDecision.Type | null): LocalizedText =>
  Match.value(decision).pipe(
    Match.when("approve", () => text("approved")),
    Match.when("approve_with_notes", () => text("approvedWithNotes")),
    Match.when("send_feedback", () => text("sentBack")),
    Match.orElse(() => text("waiting")),
  );
