import { confirmationSchema, shown, verbatim } from "@r_masseater/plover";
import {
  Button,
  ButtonLink,
  Cluster,
  Code,
  CommandForm,
  ConfirmDialog,
  EmptyState,
  Field,
  Heading,
  Input,
  List,
  Main,
  Stack,
  Surface,
  Text,
} from "@r_masseater/plover/ui";
import { Array as Arr, Match, Option, Schema, String as Str, pipe } from "effect";
import { Command, UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { TokenScope } from "#/contract/index.ts";
import { messages } from "#/messages.ts";
import type { LocalizedText } from "#/messages.ts";
import { IssueKey, ListKeys, RevokeKey } from "#/view/index.ts";
import type { ListedKey } from "#/view/index.ts";

import { CopyButton, Missing, SelectField } from "./controls/index.ts";

const { text } = messages;

/** @hime5 artifact-host.screen.keys-page.message */
const Message = UiSchema.TaggedEnum({
  Typed: { name: Schema.String },
  Scoped: { scope: Schema.String },
  Submitted: { name: Schema.String, scope: Schema.String },
  Issued: { key: Schema.String },
  ClickedStop: { id: Schema.String },
  Cancelled: {},
  Confirmed: { confirmation: confirmationSchema() },
});

type Sent = typeof Message.Type;

/** @hime5 artifact-host.screen.keys-page.model */
const Model = Schema.Struct({
  name: Schema.String,
  scope: Schema.String,
  nameless: Schema.Boolean,
  issued: Schema.String,
  stopping: Schema.Option(Schema.String),
});

type State = typeof Model.Type;

const scopeText = (scope: typeof TokenScope.Type): LocalizedText =>
  Match.value(scope).pipe(
    Match.when("agent", () => text("scopeAgent")),
    Match.when("owner", () => text("scopeOwner")),
    Match.when("readonly", () => text("scopeReadonly")),
    Match.exhaustive,
  );

/** @hime5 artifact-host.screen.keys-page.asked */
type Asked = Readonly<{ name: string; scope: typeof TokenScope.Type }>;

const scopeOf = Schema.decodeUnknownOption(TokenScope);

const askedFor = (name: string, scope: string): Option.Option<Asked> =>
  Option.all({
    name: Option.liftPredicate(Str.trim(name), Str.isNonEmpty),
    scope: scopeOf(scope),
  });

const NameField = (html: Html.H<Sent>, { name, nameless }: State): View.Content<Sent> =>
  Field(html, {
    label: text("keyName"),
    description: Option.none(),
    error: Option.liftPredicate(text("keyNameRequired"), () => nameless),
    control: (label) =>
      Input(html, {
        label,
        name: "name",
        autocomplete: "off",
        value: name,
        onUpdate: (typed) => Message.Typed({ name: typed }),
      }),
  });

const ScopeField = (html: Html.H<Sent>, { scope }: State): View.Content<Sent> =>
  SelectField(html, {
    label: text("scope"),
    name: "scope",
    chosen: scope,
    options: pipe(
      ["agent", "readonly", "owner"] as const,
      Arr.map((value) => ({ value, label: scopeText(value) })),
    ),
    onChoose: (chosen) => Message.Scoped({ scope: chosen }),
  });

const IssuedKey = (html: Html.H<Sent>, { issued }: State): readonly View.Content<Sent>[] => {
  if (issued === "") {
    return [];
  }
  const copy = CopyButton(html, { key: issued, props: { text: issued, kind: "key" } });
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
    Text(html.p, { size: "sm", quiet: true }).children(scopeText(scope)),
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
  init: () => ({ name: "", scope: "agent", nameless: false, issued: "", stopping: Option.none() }),
  update: {
    Typed: (step, { name }) => step.evolve({ name }),
    Scoped: (step, { scope }) => step.evolve({ scope }),
    Submitted: (step, { name, scope }) =>
      askedFor(name, scope).pipe(
        Option.map((asked) => IssueKey.make(asked)),
        Option.map(Command.map((key) => Message.Issued({ key }))),
        Option.match({
          onNone: () => step.evolve({ nameless: true }),
          onSome: (issue) => step.evolve({ nameless: false }).run(issue),
        }),
      ),
    Issued: (step, { key }) => step.evolve({ issued: key, name: "" }),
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
        submit: text("makeKey"),
        dirty: false,
        key: "key.new",
        onSubmit: ({ name = "", scope = "" }) => Message.Submitted({ name, scope }),
        children: [NameField(html, state), ScopeField(html, state)],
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
