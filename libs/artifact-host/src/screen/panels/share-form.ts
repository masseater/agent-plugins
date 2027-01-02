import { Button, Cluster, Field, Stack, TextArea } from "@r_masseater/plover/ui";
import { Array as Arr, Option, Schema, String as Str, pipe } from "effect";
import { Command, UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { VISIBILITY, Visibility } from "#/contract/index.ts";
import { messages } from "#/messages.ts";
import { COPIED_KIND, CheckLine, CopyButton, SelectField } from "#/screen/controls/index.ts";
import { visibilityText } from "#/screen/words/index.ts";
import { ArtifactView, ShareArtifact } from "#/view/index.ts";

const { text } = messages;

/** @hime5 artifact-host.screen.share-form.message */
const Message = UiSchema.TaggedEnum({
  Chose: { visibility: Schema.String },
  Wrote: { emails: Schema.String },
  Followed: { latest: Schema.Boolean },
  Pinned: { revision: Schema.String },
  ClickedSave: {},
});

type Sent = typeof Message.Type;

/** @hime5 artifact-host.screen.share-form.model */
const Model = Schema.Struct({
  visibility: Visibility,
  emails: Schema.String,
  latest: Schema.Boolean,
  pinned: Schema.Finite,
});

type Shown = typeof Model.Type;

const isVisibility = Schema.is(Visibility);

const emailsIn = (written: string): readonly string[] =>
  pipe(written, Str.split("\n"), Arr.map(Str.trim), Arr.filter(Str.isNonEmpty));

const pinnedIn = ({ latest, pinned }: Shown): Option.Option<number> =>
  pipe(
    Option.some(pinned),
    Option.filter(() => !latest),
  );

const VisibilityField = (html: Html.H<Sent>, { visibility }: Shown): View.Content<Sent> =>
  SelectField(html, {
    label: text("whoCanSee"),
    name: "visibility",
    chosen: visibility,
    options: pipe(
      Visibility.literals,
      Arr.map((value) => ({ value, label: visibilityText(value) })),
    ),
    onChoose: (value) => Message.Chose({ visibility: value }),
  });

const EmailsField = (
  html: Html.H<Sent>,
  { visibility, emails }: Shown,
): readonly View.Content<Sent>[] => {
  if (visibility !== VISIBILITY.allowlist) {
    return [];
  }
  return [
    Field(html, {
      label: text("emails"),
      description: Option.none(),
      error: Option.none(),
      control: (label) =>
        TextArea(html, {
          label,
          value: emails,
          onUpdate: (written) => Message.Wrote({ emails: written }),
        }),
    }),
  ];
};

const PinnedField = (
  html: Html.H<Sent>,
  { latest, pinned }: Shown,
  versions: (typeof ArtifactView.Type)["versions"],
): readonly View.Content<Sent>[] => {
  if (latest) {
    return [];
  }
  return [
    SelectField(html, {
      label: text("sharedVersion"),
      name: "pinned",
      chosen: String(pinned),
      options: pipe(
        versions,
        Arr.map(({ number }) => ({
          value: String(number),
          label: text("version", { number: String(number) }),
        })),
      ),
      onChoose: (revision) => Message.Pinned({ revision }),
    }),
  ];
};

/** @stability experimental */
export const ShareForm = Html.component({
  name: "ShareForm",
  props: ArtifactView,
  model: Model,
  message: Message,
}).make({
  init: ({ props: { sharing, latestRevision } }) => ({
    visibility: sharing.visibility,
    emails: pipe(sharing.allowedEmails, Arr.join("\n")),
    latest: sharing.pinnedRevision === null,
    pinned: sharing.pinnedRevision ?? latestRevision,
  }),
  update: {
    Chose: (step, { visibility }) =>
      pipe(
        Option.liftPredicate(visibility, isVisibility),
        Option.match({
          onNone: () => step.model,
          onSome: (chosen) => step.evolve({ visibility: chosen }),
        }),
      ),
    Wrote: (step, { emails }) => step.evolve({ emails }),
    Followed: (step, { latest }) => step.evolve({ latest }),
    Pinned: (step, { revision }) => step.evolve({ pinned: Number(revision) }),
    ClickedSave: (step) =>
      step.run(
        ShareArtifact.make({
          slug: step.props.slug,
          visibility: step.model.visibility,
          allowedEmails: emailsIn(step.model.emails),
          pinnedRevision: pipe(step.model, pinnedIn, Option.getOrNull),
        }).pipe(Command.asNoop),
      ),
  },
  view: (html, model) => {
    const { url, versions } = html.props;
    const latest = CheckLine(html, {
      label: text("alwaysLatest"),
      checked: model.latest,
      onToggle: (following) => Message.Followed({ latest: following }),
    });
    const save = Button(html, {
      props: { disabled: html.isRunning(ShareArtifact) },
      onPress: Message.ClickedSave(),
    }).children(text("save"));
    const copy = CopyButton(html, { props: { text: url, kind: COPIED_KIND.link } });
    return Stack(html.div, { gap: "md" }).children(
      VisibilityField(html, model),
      EmailsField(html, model),
      Cluster(html.div).children(latest),
      PinnedField(html, model, versions),
      Cluster(html.div, { justify: "between" }).children(copy, save),
    );
  },
});
