import { Button, Icon } from "@r_masseater/plover/ui";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Square, SquareCheck } from "lucide";

import type { LocalizedText } from "#/messages.ts";

import { pressedAs } from "./pressed.ts";

const boxOf = (checked: boolean): typeof Square => {
  if (checked) {
    return SquareCheck;
  }
  return Square;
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
  const { state } = pressedAs(checked, "ghost");
  return Button(html, { variant: "ghost", size: "sm", onPress: onToggle(!checked) })
    .attr("aria-pressed", state)
    .children(Icon(html, { node: boxOf(checked), size: "sm" }), label);
};
