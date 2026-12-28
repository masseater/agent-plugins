import { Match } from "effect";

import type { Visibility } from "#/contract/index.ts";
import { messages } from "#/messages.ts";
import type { LocalizedText } from "#/messages.ts";

const { text } = messages;

/** @stability experimental */
export const visibilityText = (visibility: typeof Visibility.Type): LocalizedText =>
  Match.value(visibility).pipe(
    Match.when("private", () => text("onlyMe")),
    Match.when("unlisted", () => text("anyoneWithLink")),
    Match.when("allowlist", () => text("chosenPeople")),
    Match.exhaustive,
  );
