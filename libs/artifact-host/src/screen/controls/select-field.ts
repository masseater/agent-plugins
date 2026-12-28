import { NativeSelect, SelectOption, Stack, Text } from "@r_masseater/plover/ui";
import { Array as Arr, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import type { LocalizedText } from "#/messages.ts";

type Options<Msg> = Readonly<{
  label: LocalizedText;
  name: string;
  chosen: string;
  options: readonly Readonly<{ value: string; label: LocalizedText }>[];
  onChoose: (value: string) => Msg;
}>;

/** @stability experimental */
export const SelectField = <Msg>(
  html: Html.H<Msg>,
  { label, name, chosen, options, onChoose }: Options<Msg>,
): View.Content<Msg> => {
  const choices = pipe(
    options,
    Arr.map(({ value, label: shown }) =>
      SelectOption(html, { value, selected: value === chosen })
        .key(value)
        .children(shown),
    ),
  );
  return Stack(html.div, { gap: "xs" }).children(
    Text(html.span, { size: "sm", bold: true }).children(label),
    NativeSelect(html, { label, name })
      .on("change", ({ value }) => onChoose(value))
      .children(choices),
  );
};
