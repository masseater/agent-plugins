import { MARKDOWN_EXTENSION } from "@r_masseater/glossary";
import { join, parent } from "@r_masseater/quinvaro";
import {
  tag,
  defineRule,
  descendants,
  linksOf,
  localTargetOf,
  subHeadingsOf,
  titleOf,
} from "@r_masseater/y8";
import { bannedHeading } from "@r_masseater/y8-rules";
import { Array as Arr, Option, String as Str, pipe } from "effect";

import { fieldOf } from "./skill-fields.ts";
import { USECASES_DIRECTORY } from "./skill-place.ts";
import { isUsecasesHeading, usecasesHeading } from "./skill-sections.ts";
import type { Rule, RuleContext } from "./y8-types.ts";

/** @hime5 agent-md-rules.skill-rules.first-line */
const TOP_LINE = 1;

/** @hime5 agent-md-rules.skill-rules.ordered-max */
const ORDERED_MAX = 5;

/** @hime5 agent-md-rules.skill-rules.person */
const PERSON =
  /(?<!\w[-/.]|@)\b(?:I|[Mm]e|[Mm]y|[Ww]e|[Uu]s|[Oo]ur|[Yy]ou|[Yy]our)\b(?![-/.]\w)|(?<!\p{Script=Han})[私僕](?!\p{Script=Han})|[私僕](?:達|自身)|あなた|我々/u;

const skillDirectory = (context: RuleContext): string => parent(context.filename);

/** @hime5 agent-md-rules.skill-rules.skill-title */
export const skillTitle: Rule = defineRule({
  meta: { description: "The level 1 title of SKILL.md is its name" },
  create: (context) => ({
    document: (): void => {
      const title = titleOf(context);
      const name = fieldOf(context, "name");
      const matches = pipe(
        Option.all({ title, name }),
        Option.exists(({ title: heading, name: value }) => heading.text === value),
      );
      if (Option.isSome(name) && !matches) {
        context.report({ line: TOP_LINE, message: `Start with the title ${name.value}` });
      }
    },
  }),
});

const linkedTargets = (context: RuleContext): readonly string[] =>
  pipe(
    linksOf(context),
    Arr.flatMap((node) => Option.toArray(localTargetOf(context)(node))),
  );

/** @hime5 agent-md-rules.skill-rules.skill-usecases */
export const skillUsecases: Rule = defineRule({
  meta: {
    description: "A skill with a usecases directory links every use case",
    readsOtherFiles: true,
  },
  create: (context) => ({
    document: (): void => {
      const directory = join(skillDirectory(context))(USECASES_DIRECTORY);
      const usecases = pipe(
        context.filesUnder(directory),
        Arr.filter(Str.endsWith(MARKDOWN_EXTENSION)),
      );
      const hasSection = pipe(subHeadingsOf(context), Arr.some(isUsecasesHeading));
      if (Arr.isReadonlyArrayNonEmpty(usecases) && !hasSection) {
        context.report({
          line: TOP_LINE,
          message: `Add the section "${usecasesHeading(context)}"`,
        });
      }
      const linked = linkedTargets(context);
      for (const path of pipe(
        usecases,
        Arr.filter((usecase) => !Arr.contains(linked, usecase)),
      )) {
        context.report({ line: TOP_LINE, message: `Link the use case ${path}` });
      }
    },
  }),
});

/** @hime5 agent-md-rules.skill-rules.skill-description-person */
export const skillDescriptionPerson: Rule = defineRule({
  meta: { description: "The description is written in the third person" },
  create: (context) => ({
    document: (): void => {
      const personal = pipe(
        fieldOf(context, "description"),
        Option.flatMap(Str.match(PERSON)),
        Option.map(([word]) => word),
      );
      if (Option.isSome(personal)) {
        context.report({
          line: TOP_LINE,
          message: `Write the description in the third person, without "${personal.value}"`,
        });
      }
    },
  }),
});

/** @hime5 agent-md-rules.skill-rules.skill-no-when-section */
export const skillNoWhenSection: Rule = bannedHeading({
  pattern:
    /^(?=.*\bwhen (?:not )?to (?:use|load)\b)(?:(?:when|not|to|use|load|this|the|skill|it|and|or)\b\W*)+$|^(?:この)?(?:スキル)?[をはの]?、?(?:いつ使う(?:のか|か)?|使(?:う|わない)とき|使用(?:する|しない)とき|使いどころ|使用タイミング)$/iu,
  description: "SKILL.md has no when-to-use section",
  message: "the agent decides from the description before reading the body",
});

/** @hime5 agent-md-rules.skill-rules.step-heading */
const isStepHeading = /^(?:step|ステップ|手順)\s*\d+|^\d+(?:[)．]|\.(?!\d|x(?![\p{L}\p{N}])))/iu;

/** @hime5 agent-md-rules.skill-rules.skill-no-steps */
export const skillNoSteps: Rule = defineRule({
  meta: { description: "SKILL.md has no numbered steps; procedures go to usecases" },
  create: (context) => ({
    document: (): void => {
      for (const heading of pipe(
        subHeadingsOf(context),
        Arr.filter(({ text }) => isStepHeading.test(text)),
      )) {
        context.report({ node: heading.node, message: "Move numbered steps to a use case" });
      }
      const lists = pipe(
        descendants(context.root),
        Arr.filter((node) => node.type === tag().list && node.data.ordered),
        Arr.filter((node) => node.children.length > ORDERED_MAX),
      );
      for (const node of lists) {
        context.report({
          node,
          message: `Ordered list of more than ${String(ORDERED_MAX)} steps; move it to a use case`,
        });
      }
    },
  }),
});
