import { verbatim } from "@r_masseater/plover";
import { Button, Cluster, Stack, Text } from "@r_masseater/plover/ui";
import { Array as Arr, Schema, pipe } from "effect";
import { Command, UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { CommentThread } from "#/contract/index.ts";
import { messages } from "#/messages.ts";
import type { LocalizedText } from "#/messages.ts";
import { signedStamp } from "#/screen/words/index.ts";
import { ResolveThread } from "#/view/index.ts";

import { CommentComposer } from "./comment-composer.ts";

const { text } = messages;

type Thread = typeof CommentThread.Type;

/** @hime5 artifact-host.screen.thread-card.message */
const Message = UiSchema.TaggedEnum({ ClickedResolve: {} });

const sentText = ({ sentToAi }: Thread["comments"][number]): string => {
  if (sentToAi) {
    return text("sentToAgent");
  }
  return "";
};

const CommentLines = <Msg>(
  html: Html.H<Msg>,
  comment: Thread["comments"][number],
  timeZone: string,
): View.Content<Msg> => {
  const signed = pipe(
    [signedStamp(comment.author, comment.createdAt, timeZone), sentText(comment)],
    Arr.filter((part) => part !== ""),
    Arr.join(" · "),
  );
  return Stack(html.div, { gap: "xs" })
    .key(comment.id)
    .children(
      Text(html.p, { preserve: true }).children(verbatim(comment.body)),
      Text(html.p, { size: "sm", quiet: true }).children(verbatim(signed)),
    );
};

const resolveText = (resolved: boolean): LocalizedText => {
  if (resolved) {
    return text("reopen");
  }
  return text("resolve");
};

/** @stability experimental */
export const ThreadCard = Html.component({
  name: "ThreadCard",
  props: Schema.Struct({
    slug: Schema.String,
    revision: Schema.Finite,
    timeZone: Schema.String,
    thread: CommentThread,
  }),
  model: Schema.Struct({}),
  message: Message,
}).make({
  init: () => ({}),
  update: {
    ClickedResolve: (step) => {
      const { slug, thread } = step.props;
      const { threadId, resolved } = thread;
      return step.run(
        ResolveThread.make({ slug, threadId, resolved: !resolved }).pipe(Command.asNoop),
      );
    },
  },
  view: (html) => {
    const { slug, revision, timeZone, thread } = html.props;
    const settle = Button(html, {
      variant: "outline",
      size: "sm",
      props: { disabled: html.isRunning(ResolveThread) },
      onPress: Message.ClickedResolve(),
    }).children(resolveText(thread.resolved));
    return Stack(html.div, { gap: "md" }).children(
      pipe(
        thread.comments,
        Arr.map((comment) => CommentLines(html, comment, timeZone)),
      ),
      CommentComposer(html, { props: { slug, revision, threadId: thread.threadId } }),
      Cluster(html.div).children(settle),
    );
  },
});
