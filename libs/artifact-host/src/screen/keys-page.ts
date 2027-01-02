import { confirmationSchema, shown, verbatim } from "@r_masseater/plover";
import {
  Button,
  ButtonLink,
  Cluster,
  Code,
  CommandForm,
  ConfirmDialog,
  EmptyState,
  Heading,
  List,
  Main,
  Stack,
  Surface,
  Text,
} from "@r_masseater/plover/ui";
import { Array as Arr, Option, Schema, pipe } from "effect";
import { Command, UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { NewTokenInput } from "#/contract/index.ts";
import { messages } from "#/messages.ts";
import type { LocalizedText } from "#/messages.ts";
import { IssueKey, ListKeys, RevokeKey } from "#/view/index.ts";
import type { ListedKey } from "#/view/index.ts";

import { COPIED_KIND, CopyButton, Missing } from "./controls/index.ts";

const { text } = messages;

/** @hime5 artifact-host.screen.keys-page.message */
const Message = UiSchema.TaggedEnum({
  Submitted: NewTokenInput.fields,
  Issued: { key: Schema.String },
  ClickedStop: { id: Schema.String },
  Cancelled: {},
  Confirmed: { confirmation: confirmationSchema() },
});

type Sent = typeof Message.Type;

/** @hime5 artifact-host.screen.keys-page.model */
const Model = Schema.Struct({
  issued: Schema.String,
  stopping: Schema.Option(Schema.String),
});

type State = typeof Model.Type;

type Scope = (typeof NewTokenInput.Type)["scope"];

const scopeTexts = (): Readonly<Record<Scope, LocalizedText>> => ({
  agent: text("scopeAgent"),
  readonly: text("scopeReadonly"),
  owner: text("scopeOwner"),
});

const IssuedKey = (html: Html.H<Sent>, { issued }: State): readonly View.Content<Sent>[] => {
  if (issued === "") {
    return [];
  }
  const copy = CopyButton(html, { key: issued, props: { text: issued, kind: COPIED_KIND.key } });
  return [
    Surface(html.section, { padding: "md", gap: "sm" })
      .attr("aria-live", "polite")
      .children(
        Text(html.p, { bold: true }).children(text("newKey")),
        Code(html.code).children(verbatim(issued)),
        Cluster(html.div).children(copy),
      ),
  ];
};

const KeyRow = (
  html: Html.H<Sent>,
  { id, name, scope }: typeof ListedKey.Type,
): View.Content<Sent> => {
  const about = Stack(html.div, { gap: "xs" }).children(
    Text(html.p, { bold: true }).children(verbatim(name)),
    Text(html.p, { size: "sm", quiet: true }).children(scopeTexts()[scope]),
  );
  const stop = Button(html, {
    variant: "outline",
    size: "sm",
    onPress: Message.ClickedStop({ id }),
  }).children(text("stopKey"));
  return html.li
    .key(id)
    .children(
      Cluster(html.div, { justify: "between", align: "center", nowrap: true }).children(
        about,
        stop,
      ),
    );
};

const KeyRows = (
  html: Html.H<Sent>,
  keys: readonly (typeof ListedKey.Type)[],
): View.Content<Sent> =>
  Arr.match(keys, {
    onEmpty: () => EmptyState(html, { title: text("noKeys") }),
    onNonEmpty: (listed) =>
      List(html.ul, { gap: "sm", divided: true }).children(
        pipe(
          listed,
          Arr.map((key) => KeyRow(html, key)),
        ),
      ),
  });

/** @stability experimental */
export const KeysPage = Html.component({
  name: "KeysPage",
  model: Model,
  message: Message,
  queries: { keys: { query: ListKeys, args: () => ({}) } },
}).make({
  init: () => ({ issued: "", stopping: Option.none() }),
  update: {
    Submitted: (step, { name, scope }) =>
      step.run(IssueKey.make({ name, scope }).pipe(Command.map((key) => Message.Issued({ key })))),
    Issued: (step, { key }) => step.evolve({ issued: key }),
    ClickedStop: (step, { id }) => step.evolve({ stopping: Option.some(id) }),
    Cancelled: (step) => step.evolve({ stopping: Option.none() }),
    Confirmed: (step, { confirmation }) =>
      Option.match(step.model.stopping, {
        onNone: () => step.model,
        onSome: (id) =>
          step
            .evolve({ stopping: Option.none() })
            .run(RevokeKey.make({ id, confirmation }).pipe(Command.asNoop)),
      }),
  },
  view: (html, state) =>
    shown(html, html.queries.keys, (keys) => {
      if (keys === null) {
        return Missing(html, "/keys");
      }
      const title = Heading(html, { level: 1, size: "md" }).children(text("keys"));
      const back = ButtonLink(html, { href: "/", variant: "ghost" }).children(text("allArtifacts"));
      const form = CommandForm(html, {
        command: IssueKey,
        fields: {
          name: { label: text("keyName"), autocomplete: "off" },
          scope: {
            label: text("scope"),
            initial: "agent",
            choices: scopeTexts(),
          },
        },
        submit: text("makeKey"),
        key: "key.new",
        onSubmit: Message.Submitted,
      });
      return Main(html, { width: "md", padding: "md", gap: "lg" }).children(
        Cluster(html.div, { justify: "between", align: "center" }).children(title, back),
        IssuedKey(html, state),
        form,
        KeyRows(html, keys),
        ConfirmDialog(html, {
          open: Option.isSome(state.stopping),
          title: text("stopKeyTitle"),
          description: text("stopKeyDescription"),
          confirm: text("stopKey"),
          onConfirm: (confirmation) => Message.Confirmed({ confirmation }),
          onCancel: Message.Cancelled(),
        }),
      );
    }),
});
