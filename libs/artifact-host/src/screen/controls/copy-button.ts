import { Button, Icon } from "@r_masseater/plover/ui";
import { Effect, Schema } from "effect";
import { Command, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Check, Copy } from "lucide";

import { messages } from "#/messages.ts";
import type { LocalizedText } from "#/messages.ts";

const { text } = messages;

/** @hime5 artifact-host.screen.copy-button.message */
const Message = UiSchema.TaggedEnum({ Pressed: {}, Copied: {}, Refused: {} });

/** @hime5 artifact-host.screen.copy-button.copy-text */
const CopyText = Command.make("CopyText", { args: { text: Schema.String } }, ({ text: copied }) =>
  Effect.tryPromise({
    try: () => navigator.clipboard.writeText(copied),
    catch: () => Message.Refused(),
  }).pipe(Effect.match({ onSuccess: () => Message.Copied(), onFailure: (refused) => refused })),
);

/** @hime5 artifact-host.screen.copy-button.copied-kind-by-name */
export const COPIED_KIND = { link: "link", key: "key" } as const;

const CopiedKind = Schema.Literals([COPIED_KIND.link, COPIED_KIND.key]);

/** @hime5 artifact-host.screen.copy-button.labels */
const LABELS = { link: "copyLink", key: "copyKey" } as const;

const faceOf = (
  copied: boolean,
  kind: typeof CopiedKind.Type,
): Readonly<{ node: typeof Check; label: LocalizedText }> => {
  if (copied) {
    return { node: Check, label: text("copied") };
  }
  return { node: Copy, label: text(LABELS[kind]) };
};

/** @stability experimental */
export const CopyButton = Html.component({
  name: "CopyButton",
  props: Schema.Struct({ text: Schema.String, kind: CopiedKind }),
  model: Schema.Struct({ copied: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ copied: false }),
  update: {
    Pressed: (step) => step.run(CopyText.make({ text: step.props.text })),
    Copied: (step) => step.evolve({ copied: true }),
    Refused: (step) => step.evolve({ copied: false }),
  },
  view: (html, { copied }) => {
    const { node, label } = faceOf(copied, html.props.kind);
    return Button(html, { variant: "outline", onPress: Message.Pressed() }).children(
      Icon(html, { node, size: "sm" }),
      label,
    );
  },
});
