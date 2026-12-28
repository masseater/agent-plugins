import { Button, Cluster, Stack } from "@r_masseater/plover/ui";
import { Option, Schema, String as Str, pipe } from "effect";
import { Command, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";

import { FeedbackAnchor } from "#/contract/index.ts";
import { messages } from "#/messages.ts";
import type { LocalizedText } from "#/messages.ts";
import { CheckLine, WritingField } from "#/screen/controls/index.ts";
import { AddComment } from "#/view/index.ts";

const { text } = messages;

/** @hime5 artifact-host.screen.comment-composer.message */
const Message = UiSchema.TaggedEnum({
  Wrote: { body: Schema.String },
  ToldAgent: { checked: Schema.Boolean },
  ClickedSend: {},
  Stored: {},
});

/** @hime5 artifact-host.screen.comment-composer.events */
const Events = UiSchema.TaggedEnum({ Done: {} });

const labelOf = (threadId: string): LocalizedText => {
  if (Str.isEmpty(threadId)) {
    return text("writeComment");
  }
  return text("reply");
};

/** @stability experimental */
export const CommentComposer = Html.component({
  name: "CommentComposer",
  props: Schema.Struct({
    slug: Schema.String,
    revision: Schema.Finite,
    anchor: FeedbackAnchor.pipe(Schema.optionalKey),
    threadId: Schema.String.pipe(Schema.optionalKey),
  }),
  model: Schema.Struct({ body: Schema.String, toAgent: Schema.Boolean }),
  message: Message,
  events: Events,
}).make({
  init: () => ({ body: "", toAgent: true }),
  update: {
    Wrote: (step, { body }) => step.evolve({ body }),
    ToldAgent: (step, { checked }) => step.evolve({ toAgent: checked }),
    ClickedSend: (step) => {
      const { body: written, toAgent: sendToAi } = step.model;
      return pipe(
        Option.liftPredicate(Str.trim(written), Str.isNonEmpty),
        Option.map((body) => AddComment.make({ ...step.props, body, sendToAi })),
        Option.map((add) => add.pipe(Command.as(Message.Stored()))),
        Option.match({ onNone: () => step.model, onSome: (add) => step.run(add) }),
      );
    },
    Stored: (step) => step.evolve({ body: "" }).emit(Events.Done()),
  },
  view: (html, { body, toAgent }) => {
    const { threadId = "" } = html.props;
    const send = Button(html, {
      size: "sm",
      props: { disabled: html.isRunning(AddComment) },
      onPress: Message.ClickedSend(),
    }).children(text("send"));
    const told = CheckLine(html, {
      label: text("sendToAgent"),
      checked: toAgent,
      onToggle: (checked) => Message.ToldAgent({ checked }),
    });
    return Stack(html.div, { gap: "sm" }).children(
      WritingField(html, {
        label: labelOf(threadId),
        value: body,
        onUpdate: (written) => Message.Wrote({ body: written }),
        onSubmit: Message.ClickedSend(),
      }),
      Cluster(html.div, { justify: "between", align: "center" }).children(told, send),
    );
  },
});
