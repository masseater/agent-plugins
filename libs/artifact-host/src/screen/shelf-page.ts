import { shown, verbatim } from "@r_masseater/plover";
import {
  ButtonLink,
  Cluster,
  EmptyState,
  Heading,
  Input,
  Link,
  List,
  Main,
  Stack,
  Text,
} from "@r_masseater/plover/ui";
import { Array as Arr, Option, Order, Schema, pipe } from "effect";
import { UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { messages } from "#/messages.ts";
import { ListArtifacts } from "#/view/index.ts";
import type { ShelfItem } from "#/view/index.ts";

import { Missing } from "./controls/index.ts";
import { artifactPath } from "./routes.ts";
import { decisionText, visibilityText } from "./words/index.ts";

const { text } = messages;

type Item = typeof ShelfItem.Type;

/** @hime5 artifact-host.screen.shelf-page.message */
const Message = UiSchema.TaggedEnum({ Typed: { search: Schema.String } });

/** @hime5 artifact-host.screen.shelf-page.none-open */
const NONE_OPEN = 0;

const isDone = ({ review, openThreads }: Item): boolean =>
  review !== null && openThreads === NONE_OPEN;

/** @hime5 artifact-host.screen.shelf-page.waiting-first */
const WAITING_FIRST = Order.mapInput(Order.Boolean, isDone);

const factsOf = ({ review, revision, openThreads, project }: Item): readonly string[] => [
  decisionText(review),
  ...pipe(
    [text("openComments", { count: openThreads })],
    Arr.filter(() => openThreads > NONE_OPEN),
  ),
  text("version", { number: String(revision) }),
  ...pipe(Option.fromNullOr(project), Option.toArray),
];

const Row = <Msg>(html: Html.H<Msg>, item: Item): View.Content<Msg> => {
  const title = Text(html.span, { bold: true }).children(verbatim(item.title));
  const facts = pipe(factsOf(item), Arr.join(" · "));
  const about = Stack(html.div, { gap: "xs" }).children(
    Link(html, { href: artifactPath(item.slug), quiet: true }).children(title),
    Text(html.p, { size: "sm", quiet: true }).children(verbatim(facts)),
  );
  const seenBy = Text(html.span, { size: "sm", quiet: true }).children(
    visibilityText(item.visibility),
  );
  return html.li
    .key(item.slug)
    .children(
      Cluster(html.div, { justify: "between", align: "center", nowrap: true }).children(
        about,
        seenBy,
      ),
    );
};

const Rows = <Msg>(html: Html.H<Msg>, items: readonly Item[]): View.Content<Msg> =>
  Arr.match(
    pipe(
      items,
      Arr.sortWith((item) => item, WAITING_FIRST),
    ),
    {
      onEmpty: () => EmptyState(html, { title: text("noArtifacts") }),
      onNonEmpty: (sorted) =>
        List(html.ul, { gap: "sm", divided: true }).children(
          pipe(
            sorted,
            Arr.map((item) => Row(html, item)),
          ),
        ),
    },
  );

/** @stability experimental */
export const ShelfPage = Html.component({
  name: "ShelfPage",
  model: Schema.Struct({ search: Schema.String }),
  message: Message,
  queries: { artifacts: { query: ListArtifacts, args: ({ model }) => ({ text: model.search }) } },
}).make({
  init: () => ({ search: "" }),
  update: { Typed: (step, { search }) => step.evolve({ search }) },
  view: (html, { search }) =>
    shown(html, html.queries.artifacts, (found) => {
      if (found === null) {
        return Missing(html, "/");
      }
      const title = Heading(html, { level: 1, size: "md" }).children(text("shelf"));
      const keys = ButtonLink(html, { href: "/keys", variant: "ghost" }).children(text("keys"));
      return Main(html, { width: "md", padding: "md", gap: "lg" }).children(
        Cluster(html.div, { justify: "between", align: "center" }).children(title, keys),
        Input(html, {
          label: text("searchLabel"),
          kind: "search",
          autocomplete: "off",
          placeholder: text("searchLabel"),
          value: search,
          onUpdate: (typed) => Message.Typed({ search: typed }),
        }),
        Rows(html, found),
      );
    }),
});
