import { verbatim } from "@r_masseater/plover";
import { Button, SegmentedControl, Stack, Text } from "@r_masseater/plover/ui";
import { Array as Arr, Option, Schema, String as Str, pipe } from "effect";
import { Command, UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { ReviewDecision } from "#/contract/index.ts";
import { messages } from "#/messages.ts";
import { WritingField } from "#/screen/controls/index.ts";
import { decisionText, signedStamp } from "#/screen/words/index.ts";
import { ArtifactView, DecideReview } from "#/view/index.ts";

const { text } = messages;

/** @hime5 artifact-host.screen.review-form.message */
const Message = UiSchema.TaggedEnum({
  Chose: { decision: Schema.String },
  Wrote: { note: Schema.String },
  ClickedSend: {},
  Stored: {},
});

type Sent = typeof Message.Type;

/** @hime5 artifact-host.screen.review-form.events */
const Events = UiSchema.TaggedEnum({ Done: {} });

type Decision = typeof ReviewDecision.Type;

const isDecision = Schema.is(ReviewDecision);

const choices = (): Arr.NonEmptyReadonlyArray<Readonly<{ value: Decision; label: string }>> => {
  const labels: Readonly<Record<Decision, string>> = {
    approve: text("approve"),
    approve_with_notes: text("approveWithNotes"),
    send_feedback: text("sendBack"),
  };
  return pipe(
    ReviewDecision.literals,
    Arr.map((value) => ({ value, label: labels[value] })),
  );
};

const ChoiceList = (html: Html.H<Sent>, decision: Decision): View.Content<Sent> => {
  const items = choices();
  return SegmentedControl(html, {
    props: { value: decision, items },
    onEmit: { Picked: ({ value }) => Message.Chose({ decision: value }) },
    view: ({ root, segment, indicator }) =>
      root(html.div.attr("aria-label", text("review"))).children(
        indicator(html.span),
        pipe(
          items,
          Arr.map(({ value, label }) =>
            segment({ element: html.button, value }).children(verbatim(label)),
          ),
        ),
      ),
  });
};

/** @stability experimental */
export const ReviewForm = Html.component({
  name: "ReviewForm",
  props: Schema.Struct({
    slug: Schema.String,
    revision: Schema.Finite,
    timeZone: Schema.String,
    review: ArtifactView.fields.review,
  }),
  model: Schema.Struct({ decision: ReviewDecision, note: Schema.String }),
  message: Message,
  events: Events,
}).make({
  init: () => ({ decision: "approve", note: "" }),
  update: {
    Chose: (step, { decision }) =>
      pipe(
        Option.liftPredicate(decision, isDecision),
        Option.match({
          onNone: () => step.model,
          onSome: (chosen) => step.evolve({ decision: chosen }),
        }),
      ),
    Wrote: (step, { note }) => step.evolve({ note }),
    ClickedSend: (step) => {
      const { slug, revision } = step.props;
      const { decision, note } = step.model;
      const decided = DecideReview.make({ slug, revision, decision, note: Str.trim(note) });
      return decided.pipe(Command.as(Message.Stored()), (decide) => step.run(decide));
    },
    Stored: (step) => step.evolve({ note: "" }).emit(Events.Done()),
  },
  view: (html, { decision, note }) =>
    Stack(html.div, { gap: "md" }).children(
      pipe(
        Option.fromNullOr(html.props.review),
        Option.map((given) =>
          Stack(html.div, { gap: "xs" }).children(
            Text(html.p, { bold: true }).children(decisionText(given.decision)),
            Text(html.p, { preserve: true }).children(verbatim(given.note)),
            Text(html.p, { size: "sm", quiet: true }).children(
              signedStamp(given.decidedBy, given.decidedAt, html.props.timeZone),
            ),
          ),
        ),
        Option.toArray,
      ),
      ChoiceList(html, decision),
      WritingField(html, {
        label: text("note"),
        value: note,
        onUpdate: (written) => Message.Wrote({ note: written }),
        onSubmit: Message.ClickedSend(),
      }),
      Button(html, {
        props: { disabled: html.isRunning(DecideReview) },
        onPress: Message.ClickedSend(),
      }).children(text("send")),
    ),
});
