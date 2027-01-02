import manifest from "@r_masseater/agent-visualize/package.json" with { type: "json" };
import { guideOf } from "@r_masseater/schema-dsl";
import { Array as Arr, Console, Effect, Path, Schema, pipe } from "effect";
import { Argument, Command, Flag } from "effect/cli";

import { cards, cardsLanguage } from "./cards/index.ts";
import { figure, figureLanguage } from "./figure/index.ts";
import { outlineLanguage } from "./outline/index.ts";
import { writeSite } from "./site/index.ts";
import { writeSkillSite } from "./skill-site/index.ts";
import { writePreview, writeSlides } from "./slides/index.ts";

/** @hime5 agent-visualize.cli.smallest-count */
const SMALLEST_COUNT = 1;
/** @hime5 agent-visualize.cli.indent */
const INDENT = 2;

const encodePretty = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown, { space: INDENT }));

const printed = (result: unknown): Effect.Effect<void, Schema.SchemaError> =>
  encodePretty(result).pipe(Effect.flatMap(Console.log));

/** @hime5 agent-visualize.cli.outline-argument */
const outline = Argument.String("outline").pipe(
  Argument.withDescription("The outline file; its pages are relative to its folder"),
);

/** @hime5 agent-visualize.cli.out-argument */
const out = Argument.String("out").pipe(Argument.withDescription("The folder to write to"));

/** @hime5 agent-visualize.cli.pages-command */
const pages = Command.make(
  "pages",
  { outline, out },
  Effect.fn(function* buildPages(input) {
    const path = yield* Path.Path;
    const written = yield* writeSite(path.resolve(input.outline), path.resolve(input.out));
    yield* printed(written);
  }),
).pipe(Command.withDescription("Builds a documentation site from Markdown pages"));

/** @hime5 agent-visualize.cli.skills-command */
const skills = Command.make(
  "skills",
  {
    packages: Argument.String("package").pipe(
      Argument.withDescription(
        "Directory of an npm package that ships skills/, or a glob pattern for several",
      ),
      Argument.atLeast(SMALLEST_COUNT),
    ),
    out: Flag.String("out").pipe(Flag.withDescription("Directory to write the site to")),
    noLanding: Flag.Boolean("no-landing").pipe(
      Flag.withDescription(
        "Do not write index.html at the root, for a site that is copied into another site",
      ),
      Flag.withDefault(false),
    ),
  },
  Effect.fn(function* buildSkills(input) {
    const { books, files, skipped } = yield* writeSkillSite({
      packages: input.packages,
      out: input.out,
      landing: !input.noLanding,
    });
    if (Arr.isReadonlyArrayNonEmpty(skipped)) {
      yield* Console.log(`skipped (no skills): ${pipe(skipped, Arr.join(", "))}`);
    }
    yield* Console.log(`${books} package(s), ${files} files -> ${input.out}`);
  }),
).pipe(Command.withDescription("Builds a documentation site from the skills of npm packages"));

/** @hime5 agent-visualize.cli.slides-command */
const slides = Command.make(
  "slides",
  {
    outline,
    out,
    pdf: Flag.Boolean("pdf").pipe(
      Flag.withDescription("Also write slides.pdf"),
      Flag.withDefault(false),
    ),
  },
  Effect.fn(function* buildSlides(input) {
    const path = yield* Path.Path;
    const written = yield* writeSlides(
      path.resolve(input.outline),
      path.resolve(input.out),
      input.pdf,
    );
    yield* printed(written);
  }),
).pipe(Command.withDescription("Builds a single-file slide deck from HTML slides"));

/** @hime5 agent-visualize.cli.preview-command */
const preview = Command.make(
  "preview",
  {
    outline,
    png: Argument.String("png").pipe(Argument.withDescription("The PNG to write")),
  },
  Effect.fn(function* previewSlides(input) {
    const path = yield* Path.Path;
    yield* writePreview(path.resolve(input.outline), path.resolve(input.png));
  }),
).pipe(Command.withDescription("Draws every slide of a deck as tiles in one PNG"));

/** @hime5 agent-visualize.cli.guides */
const GUIDES = {
  site: guideOf(outlineLanguage),
  figure: guideOf(figureLanguage),
  cards: guideOf(cardsLanguage),
};

/** @hime5 agent-visualize.cli.guide-command */
const guide = Command.make(
  "guide",
  {
    subject: Argument.Literals("subject", ["site", "figure", "cards"]).pipe(
      Argument.withDescription("What the draft describes"),
    ),
  },
  ({ subject }) => GUIDES[subject].pipe(Effect.flatMap(Console.log)),
).pipe(Command.withDescription("Prints how to write a draft"));

/**
 * @hime5 agent-visualize.cli.root-command
 * @internal
 */
export const command = Command.make("agent-visualize").pipe(
  Command.withDescription(manifest.description),
  Command.withSubcommands([pages, skills, slides, preview, figure, cards, guide]),
);
