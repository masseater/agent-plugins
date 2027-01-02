import { verbatim } from "@r_masseater/plover";
import { Button, Cluster, Link, List, Stack, Text } from "@r_masseater/plover/ui";
import { Array as Arr, Option, Schema, String as Str, pipe } from "effect";
import { Command, UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { ROLE } from "#/contract/index.ts";
import { messages } from "#/messages.ts";
import type { LocalizedText } from "#/messages.ts";
import { artifactPath, comparePath } from "#/screen/routes.ts";
import { signedStamp } from "#/screen/words/index.ts";
import { ArtifactView, RestoreVersion } from "#/view/index.ts";

const { text } = messages;

/** @hime5 artifact-host.screen.title-panel.message */
const Message = UiSchema.TaggedEnum({ ClickedRestore: { revision: Schema.Finite } });

type Sent = typeof Message.Type;

type Shown = typeof ArtifactView.Type;

type Version = Shown["versions"][number];

const versionText = (number: number, latest: number): LocalizedText => {
  if (number === latest) {
    return text("latestVersion", { number: String(number) });
  }
  return text("version", { number: String(number) });
};

const versionPath = ({ slug, latestRevision }: Shown, number: number): `/a/${string}` => {
  if (number === latestRevision) {
    return artifactPath(slug);
  }
  return `${artifactPath(slug)}/v/${number}`;
};

const versionActions = (
  html: Html.H<Sent>,
  { slug, revision, role, latestRevision }: Shown,
  { number, restorable }: Version,
): readonly View.Content<Sent>[] => {
  const compare = Link(html, { href: comparePath(slug, number, revision) }).children(
    text("compare"),
  );
  const restore = Button(html, {
    variant: "outline",
    size: "sm",
    props: { disabled: html.isRunning(RestoreVersion) },
    onPress: Message.ClickedRestore({ revision: number }),
  }).children(text("restore"));
  return pipe(
    [
      { shown: number !== revision, action: compare },
      {
        shown:
          number === revision && number !== latestRevision && role === ROLE.owner && restorable,
        action: restore,
      },
    ],
    Arr.filter(({ shown }) => shown),
    Arr.map(({ action }) => action),
  );
};

const VersionLine = (html: Html.H<Sent>, shown: Shown, version: Version): View.Content<Sent> => {
  const { number, author, createdAt, summary } = version;
  const opener = Link(html, { href: versionPath(shown, number), quiet: true }).children(
    versionText(number, shown.latestRevision),
  );
  const signed = signedStamp(author, createdAt, shown.timeZone);
  const summaries = pipe(
    Option.liftPredicate(summary, Str.isNonEmpty),
    Option.map((written) => Text(html.p, { size: "sm" }).children(verbatim(written))),
    Option.toArray,
  );
  const about = Stack(html.div, { gap: "xs" }).children(
    Text(html.div, { bold: number === shown.revision }).children(opener),
    Text(html.p, { size: "sm", quiet: true }).children(signed),
    summaries,
  );
  return html.li
    .key(String(number))
    .children(
      Cluster(html.div, { justify: "between", align: "start", nowrap: true }).children(
        about,
        versionActions(html, shown, version),
      ),
    );
};

/** @stability experimental */
export const TitlePanel = Html.component({
  name: "TitlePanel",
  props: ArtifactView,
  model: Schema.Struct({}),
  message: Message,
}).make({
  init: () => ({}),
  update: {
    ClickedRestore: (step, { revision }) =>
      step.run(RestoreVersion.make({ slug: step.props.slug, revision }).pipe(Command.asNoop)),
  },
  view: (html) => {
    const shown = html.props;
    const maker = pipe(
      Option.liftPredicate(shown.createdBy, Str.isNonEmpty),
      Option.map((name) =>
        Text(html.p, { size: "sm", quiet: true }).children(text("madeBy", { name })),
      ),
      Option.toArray,
    );
    const lines = pipe(
      shown.versions,
      Arr.map((version) => VersionLine(html, shown, version)),
    );
    return Stack(html.div, { gap: "md" }).children(
      maker,
      List(html.ol, { gap: "sm", divided: true }).children(lines),
    );
  },
});
