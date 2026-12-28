import { verbatim } from "@r_masseater/plover";
import { Button, EmptyState, List, Stack, Text } from "@r_masseater/plover/ui";
import { Array as Arr, Option, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import type { CommentThread } from "#/contract/index.ts";
import { messages } from "#/messages.ts";
import { signedStamp } from "#/screen/words/index.ts";

const { text } = messages;

/** @hime5 artifact-host.screen.comment-list.thread */
type Thread = typeof CommentThread.Type;

type Options<Msg> = Readonly<{
  threads: readonly Thread[];
  timeZone: string;
  onChoose: (threadId: string) => Msg;
}>;

const statusOf = ({ resolved }: Thread, sentToAi: boolean): readonly string[] =>
  pipe(
    [
      { shown: sentToAi, label: text("sentToAgent") },
      { shown: resolved, label: text("resolved") },
    ],
    Arr.filter(({ shown }) => shown),
    Arr.map(({ label }) => label),
  );

const lineOf = <Msg>(
  html: Html.H<Msg>,
  { thread, first }: Readonly<{ thread: Thread; first: Thread["comments"][0] }>,
  { timeZone, onChoose }: Options<Msg>,
): View.Content<Msg> => {
  const facts = [
    signedStamp(first.author, first.createdAt, timeZone),
    ...statusOf(thread, first.sentToAi),
  ];
  const body = Text(html.span, { lines: 2, align: "start" }).children(verbatim(first.body));
  const about = Text(html.span, { size: "sm", quiet: true }).children(
    pipe(facts, Arr.join(" · "), verbatim),
  );
  const opener = Button(html, {
    variant: "ghost",
    wide: true,
    onPress: onChoose(thread.threadId),
  }).children(Stack(html.span, { gap: "xs", align: "start" }).children(body, about));
  return html.li.key(thread.threadId).children(opener);
};

/** @stability experimental */
export const CommentList = <Msg>(html: Html.H<Msg>, options: Options<Msg>): View.Content<Msg> => {
  const lines = pipe(
    options.threads,
    Arr.flatMap((thread) =>
      pipe(
        Arr.head(thread.comments),
        Option.map((first) => lineOf(html, { thread, first }, options)),
        Option.toArray,
      ),
    ),
  );
  return Arr.match(lines, {
    onEmpty: () => EmptyState(html, { title: text("noComments") }),
    onNonEmpty: (found) => List(html.ul, { gap: "xs", divided: true }).children(found),
  });
};
