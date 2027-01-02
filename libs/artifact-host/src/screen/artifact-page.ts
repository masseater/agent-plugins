import { settled, shown, verbatim } from "@r_masseater/plover";
import { Fullscreen, Heading, MainRegion } from "@r_masseater/plover/ui";
import { Option, Predicate, Schema, pipe } from "effect";
import { Command, Head } from "effect/ui";
import { Html } from "effect/ui/html";

import { AnswerAsk, SetPageState, ViewArtifact } from "#/view/index.ts";

import { ArtifactScreen, FrameOf } from "./artifact-screen.ts";
import { Missing } from "./controls/index.ts";
import { PageMessage, PageModel, Panel } from "./page-message.ts";
import type { PageSent, PageShown, PageState } from "./page-message.ts";
import { artifactPath } from "./routes.ts";

const placeAfter = (
  news: Extract<PageSent, { _tag: "Heard" }>["news"],
): Option.Option<PageState["placed"]> => {
  if (Predicate.isTagged(news, "Picked")) {
    return Option.some({ _tag: "Writing", anchor: news.anchor, rect: news.rect });
  }
  if (Predicate.isTagged(news, "Opened")) {
    return Option.some({ _tag: "Reading", threadId: news.threadId, rect: news.rect });
  }
  return Option.none();
};

/** @hime5 artifact-host.screen.artifact-page.nowhere */
const NOWHERE: PageState["placed"] = { _tag: "Nowhere" };

/** @hime5 artifact-host.screen.artifact-page.unmeasured */
const UNMEASURED: PageState["viewport"] = { width: 0, height: 0 };

/** @hime5 artifact-host.screen.artifact-page.unseen */
const UNSEEN = 0;

const revisionIn = (result: Parameters<typeof settled<PageShown | null, unknown>>[0]): number =>
  pipe(
    settled(result),
    Option.flatMap(Option.fromNullOr),
    Option.match({ onNone: () => UNSEEN, onSome: ({ revision }) => revision }),
  );

/** @stability experimental */
export const ArtifactPage = Html.component({
  name: "ArtifactPage",
  props: Schema.Struct({
    slug: Schema.String,
    version: Schema.NullOr(Schema.Finite),
    bare: Schema.Boolean,
  }),
  model: PageModel,
  message: PageMessage,
  queries: {
    artifact: { query: ViewArtifact, args: ({ props: { slug, version } }) => ({ slug, version }) },
  },
}).make({
  init: () => ({
    panel: "none",
    placed: NOWHERE,
    annotating: false,
    viewport: UNMEASURED,
    shown: "",
  }),
  update: {
    Opened: (step, { panel }) => step.evolve({ panel, placed: NOWHERE }),
    LeftPlace: (step) => step.evolve({ placed: NOWHERE, shown: "" }),
    ToggledAnnotating: (step) =>
      step.evolve({ annotating: (annotating) => !annotating, placed: NOWHERE }),
    Resized: (step, { viewport }) => step.evolve({ viewport }),
    ChoseThread: (step, { threadId }) =>
      step.evolve({ shown: threadId, annotating: true, panel: Panel.enums.none }),
    Kept: (step, { values }) =>
      step.run(SetPageState.make({ slug: step.props.slug, values }).pipe(Command.asNoop)),
    Heard: (step, { news }) => {
      if (Predicate.isTagged(news, "Left")) {
        return step.evolve({ annotating: false, placed: NOWHERE });
      }
      if (Predicate.isTagged(news, "Answered")) {
        const { questionKey, prompt, chosenValue } = news;
        const { slug } = step.props;
        const revision = revisionIn(step.queries.artifact);
        return step.run(
          AnswerAsk.make({ slug, revision, questionKey, prompt, chosenValue }).pipe(Command.asNoop),
        );
      }
      return pipe(
        placeAfter(news),
        Option.match({
          onNone: () => step.model,
          onSome: (placed) => step.evolve({ placed }),
        }),
      );
    },
  },
  head: ({ queries }) =>
    pipe(
      settled(queries.artifact),
      Option.flatMap(Option.fromNullOr),
      Option.map(({ title }) => Head.title(title)),
      Option.toArray,
    ),
  view: (html, model) =>
    shown(html, html.queries.artifact, (view) => {
      if (view === null) {
        return Missing(html, artifactPath(html.props.slug));
      }
      if (html.props.bare) {
        return Fullscreen(MainRegion(html)).children(
          Heading(html, { level: 1, hidden: true }).children(verbatim(view.title)),
          FrameOf(html, view, model),
        );
      }
      return ArtifactScreen(html, view, model);
    }),
});
