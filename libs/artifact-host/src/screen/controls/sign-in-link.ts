import { ButtonLink } from "@r_masseater/plover/ui";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { messages } from "#/messages.ts";

const { text } = messages;

/** @hime5 artifact-host.screen.controls.sign-in-link.options */
type Options = Readonly<{ next: string; variant: "ghost" | "outline"; size?: "sm" }>;

/** @stability experimental */
export const SignInLink = <Msg>(html: Html.H<Msg>, { next, ...look }: Options): View.Content<Msg> =>
  ButtonLink(html, { href: `/login?next=${encodeURIComponent(next)}`, external: true, ...look })
    .attr("target", "_self")
    .children(text("signIn"));
