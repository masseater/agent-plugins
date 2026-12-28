import { Mount } from "effect/ui";
import type { Component, View } from "effect/ui";
import type { Html } from "effect/ui/html";

import type { FrameOrders } from "#/contract/index.ts";
import type { ArtifactView } from "#/view/index.ts";

import { FrameLink } from "./frame-link.ts";

/** @hime5 artifact-host.screen.artifact-frame.sandbox */
const SANDBOX =
  "allow-scripts allow-forms allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox";

/** @hime5 artifact-host.screen.artifact-frame.heard */
type Heard = Mount.Result<ReturnType<typeof FrameLink>>;

/** @stability experimental */
export const ArtifactFrame = <Msg>(
  html: Html.H<Msg>,
  { title, frameUrl }: Pick<typeof ArtifactView.Type, "frameUrl" | "title">,
  {
    orders,
    onNews,
  }: Readonly<{
    orders: typeof FrameOrders.Type;
    onNews: (heard: Heard) => Msg | typeof Component.noop;
  }>,
): View.Content<Msg> =>
  html.iframe
    .key(frameUrl)
    .attrs({
      title,
      src: frameUrl,
      sandbox: SANDBOX,
      width: "100%",
      height: "100%",
      frameborder: "0",
      referrerpolicy: "no-referrer",
    })
    .onMount(FrameLink({ orders }).pipe(Mount.map((heard) => onNews(heard))));
