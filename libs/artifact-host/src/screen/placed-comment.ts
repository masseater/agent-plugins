import { Array as Arr, Option, Predicate, pipe } from "effect";

import { messages } from "#/messages.ts";

import { CommentComposer, ThreadCard } from "./comment/index.ts";
import { PlacedPanel } from "./controls/index.ts";
import { PageMessage } from "./page-message.ts";
import type { PageDrawn, PageHtml, PageShown, PageState } from "./page-message.ts";

const { text } = messages;

/** @hime5 artifact-host.screen.placed-comment.leaving */
const LEAVING = { open: true, onClose: PageMessage.LeftPlace() };

/** @stability experimental */
export const PlacedComment = (
  html: PageHtml,
  { slug, revision, timeZone, threads }: PageShown,
  { placed, viewport }: PageState,
): readonly PageDrawn[] => {
  if (Predicate.isTagged(placed, "Writing")) {
    const { anchor, rect } = placed;
    return [
      PlacedPanel(html, {
        ...LEAVING,
        viewport,
        at: rect,
        title: text("writeComment"),
        children: [
          CommentComposer(html, {
            props: { slug, revision, anchor },
            onEmit: { Done: () => PageMessage.LeftPlace() },
          }),
        ],
      }),
    ];
  }
  if (Predicate.isTagged(placed, "Reading")) {
    const { threadId, rect } = placed;
    return pipe(
      threads,
      Arr.findFirst((thread) => thread.threadId === threadId),
      Option.map((thread) =>
        PlacedPanel(html, {
          ...LEAVING,
          viewport,
          at: rect,
          title: text("comment"),
          children: [
            ThreadCard(html, {
              key: threadId,
              props: { slug, revision, timeZone, thread },
            }),
          ],
        }),
      ),
      Option.toArray,
    );
  }
  return [];
};
