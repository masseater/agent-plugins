import { ButtonLink, Heading, Main, Stack, Text } from "@r_masseater/plover/ui";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { messages } from "#/messages.ts";

const { text } = messages;

/** @stability experimental */
export const Missing = <Msg>(html: Html.H<Msg>, next: string): View.Content<Msg> => {
  const title = Heading(html, { level: 1 }).children(text("notFound"));
  const about = Text(html.p).children(text("notFoundDescription"));
  const signIn = ButtonLink(html, {
    href: `/login?next=${encodeURIComponent(next)}`,
    variant: "outline",
  }).children(text("signIn"));
  return Main(html, { width: "sm", padding: "lg" }).children(
    Stack(html.div, { gap: "md", align: "start" }).children(title, about, signIn),
  );
};
