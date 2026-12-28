import { excerpt } from "@r_masseater/quinvaro";
import { Effect } from "effect";

import { Host } from "#/host/index.server.ts";

/** @hime5 artifact-host.inbox.screened.preview-length */
const PREVIEW_LENGTH = 280;

/** @hime5 artifact-host.inbox.screened.screened-text */
export type ScreenedText = Readonly<{
  preview: string;
  injectionFlagged: boolean;
  screened: boolean;
}>;

export const screened = (
  text: string,
  { trusted }: Readonly<{ trusted: boolean }>,
): Effect.Effect<ScreenedText, never, Host> =>
  Effect.gen(function* screenText() {
    const { screen } = yield* Host;
    const preview = excerpt({ max: PREVIEW_LENGTH })(text);
    if (trusted || text === "") {
      return { preview, injectionFlagged: false, screened: true };
    }
    const verdict = yield* screen(text);
    if (verdict === "clean") {
      return { preview, injectionFlagged: false, screened: true };
    }
    const injectionFlagged = verdict === "injected";
    return { preview: "", injectionFlagged, screened: injectionFlagged };
  });
