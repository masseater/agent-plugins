import { TextInput } from "@r_masseater/plover/ui";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import type { LocalizedText } from "#/messages.ts";

/** @stability experimental */
export const WritingField = <Msg>(
  html: Html.H<Msg>,
  {
    label,
    value,
    onUpdate,
    onSubmit,
  }: Readonly<{
    label: LocalizedText;
    value: string;
    onUpdate: (value: string) => Msg;
    onSubmit: Msg;
  }>,
): View.Content<Msg> =>
  TextInput(html, {
    props: { value, submitKey: "enter" },
    onEmit: { Updated: (event) => onUpdate(event.value), Submitted: () => onSubmit },
    view: ({ textarea }) =>
      textarea(html.textarea).attrs({ "aria-label": label, placeholder: label, rows: "2" }),
  });
