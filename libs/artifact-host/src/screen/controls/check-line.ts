import { Button, Icon } from "@r_masseater/plover/ui";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Square, SquareCheck } from "lucide";

import type { LocalizedText } from "#/messages.ts";

const faceOf = (checked: boolean): Readonly<{ node: typeof Square; pressed: "false" | "true" }> => {
  if (checked) {
    return { node: SquareCheck, pressed: "true" };
  }
  return { node: Square, pressed: "false" };
};

/** @stability experimental */
export const CheckLine = <Msg>(
  html: Html.H<Msg>,
  {
    label,
    checked,
    onToggle,
  }: Readonly<{ label: LocalizedText; checked: boolean; onToggle: (checked: boolean) => Msg }>,
): View.Content<Msg> => {
  const { node, pressed } = faceOf(checked);
  return Button(html, { variant: "ghost", size: "sm", onPress: onToggle(!checked) })
    .attr("aria-pressed", pressed)
    .children(Icon(html, { node, size: "sm" }), label);
};
