import {
  tag,
  afterTitle,
  defineRule,
  descendants,
  matchesAny,
  ownPackage,
  plainText,
  proseNodes,
  sectionLevel,
  sectionNamed,
  sentenceCount,
  subHeadingsOf,
  titleOf,
} from "@r_masseater/y8";
import { bannedHeading, titleRule } from "@r_masseater/y8-rules";
import { Array as Arr, Effect, Option, Predicate, Schema, String as Str, pipe } from "effect";

import type { MarkdownNode, Rule, RuleContext, Section } from "#/check-agent-documents/y8-types.ts";

/** @hime5 agent-md-rules.agents-rules.one */
const ONE = 1;

/** @hime5 agent-md-rules.agents-rules.directory-tree */
const TREE = /[├└]──/u;

/** @hime5 agent-md-rules.agents-rules.commands-headings */
export const COMMANDS: readonly string[] = ["Commands"];

/** @hime5 agent-md-rules.agents-rules.stack-headings */
export const STACK: readonly string[] = ["Tech stack"];

/** @hime5 agent-md-rules.agents-rules.names */
const Names = Schema.Array(Schema.String);

const expectedTitle = (context: RuleContext): Option.Option<string> =>
  pipe(
    ownPackage(context),
    Option.filter(({ directory }) => Str.isNonEmpty(directory)),
    Option.flatMap((manifest) =>
      pipe(Option.fromNullishOr(manifest.data["name"]), Option.filter(Predicate.isString)),
    ),
  );

/** @hime5 agent-md-rules.agents-rules.agents-title */
export const agentsTitle: Rule = titleRule({
  description: "AGENTS.md opens with the package or repository name as its title",
  readsOtherFiles: true,
  expected: expectedTitle,
});

/** @hime5 agent-md-rules.agents-rules.agents-opening */
export const agentsOpening: Rule = defineRule({
  meta: { description: "A paragraph right after the title says what this is" },
  create: (context) => ({
    document: (): void => {
      const opens = pipe(
        afterTitle(context),
        Option.exists((node) => node.type === tag().paragraph),
      );
      if (Option.isSome(titleOf(context)) && !opens) {
        context.report({
          line: ONE,
          message: "Write a paragraph after the title that says what this is",
        });
      }
    },
  }),
});

const describeSections = (sections: readonly (readonly string[])[]): string =>
  pipe(
    sections,
    Arr.map((names) => Arr.join(names, " or ")),
    Arr.join(", "),
  );

const sectionHeadings = (context: RuleContext): readonly string[] =>
  pipe(
    subHeadingsOf(context),
    Arr.filter(({ level }) => level === sectionLevel()),
    Arr.map(({ text }) => text),
  );

/** @hime5 agent-md-rules.agents-rules.section-option */
const Sections = Schema.Array(Names).pipe(Schema.withDecodingDefaultKey(Effect.succeed([])));

/** @hime5 agent-md-rules.agents-rules.agents-sections */
export const agentsSections: Rule = defineRule({
  meta: { description: "The level 2 headings are exactly the configured sections, in order" },
  options: Schema.Struct({ sections: Sections }),
  create: (context) => ({
    document: (): void => {
      const expected = context.options.sections;
      const actual = sectionHeadings(context);
      const same =
        actual.length === expected.length &&
        pipe(
          Arr.zip(expected, actual),
          Arr.every(([names, text]) => matchesAny(names)(text)),
        );
      if (Arr.isReadonlyArrayNonEmpty(expected) && !same) {
        context.report({
          line: ONE,
          message: `Use exactly these level 2 sections in order: ${describeSections(expected)}`,
        });
      }
    },
  }),
});

const hasCode = (section: Section): boolean =>
  pipe(
    section.blocks,
    Arr.flatMap((block) => [block, ...descendants(block)]),
    Arr.some((node) => node.type === tag().codeBlock || node.type === tag().code),
  );

/** @hime5 agent-md-rules.agents-rules.commands-option */
const CommandsHeadings = Names.pipe(Schema.withDecodingDefaultKey(Effect.succeed(COMMANDS)));

/** @hime5 agent-md-rules.agents-rules.agents-commands */
export const agentsCommands: Rule = defineRule({
  meta: { description: "The commands section shows at least one command in code" },
  options: Schema.Struct({ headings: CommandsHeadings }),
  create: (context) => ({
    document: (): void => {
      const missing = pipe(
        sectionNamed(context.options.headings)(context),
        Option.filter((section) => !hasCode(section)),
      );
      for (const section of Option.toArray(missing)) {
        context.report({ node: section.heading.node, message: "Show the commands in code" });
      }
    },
  }),
});

/** @hime5 agent-md-rules.agents-rules.root-lines */
export const ROOT_LINES = 100;

/** @hime5 agent-md-rules.agents-rules.max-lines-option */
const MaxLines = Schema.Finite.pipe(Schema.withDecodingDefaultKey(Effect.succeed(ROOT_LINES)));

/** @hime5 agent-md-rules.agents-rules.agents-length */
export const agentsLength: Rule = defineRule({
  meta: { description: "Agent instructions stay short: the code and the skills hold the details" },
  options: Schema.Struct({ max: MaxLines }),
  create: (context) => ({
    document: (): void => {
      const { max } = context.options;
      const written = pipe(context.lines, Arr.reverse, Arr.dropWhile(Str.isEmpty)).length;
      if (written > max) {
        context.report({
          line: max + ONE,
          message: `${String(written)} lines; keep it within ${String(max)}`,
        });
      }
    },
  }),
});

/** @hime5 agent-md-rules.agents-rules.agents-workspace-shape */
export const agentsWorkspaceShape: Rule = defineRule({
  meta: { description: "A workspace AGENTS.md is a short paragraph and rules, without sections" },
  create: (context) => ({
    document: (): void => {
      for (const heading of subHeadingsOf(context)) {
        context.report({
          node: heading.node,
          message: "A workspace AGENTS.md has no sections; keep only what this workspace adds",
        });
      }
    },
  }),
});

/** @hime5 agent-md-rules.agents-rules.agents-skill-owned */
export const agentsSkillOwned: Rule = bannedHeading({
  pattern:
    /pull request|\bPRs?\b|commit|code style|coding (?:standards|style|conventions)|testing|test (?:policy|guidelines)|プルリクエスト|コミット|コードスタイル|コーディング規約|テスト方針/iu,
  description: "AGENTS.md leaves pull requests, commits, code style and testing to skills",
  message: "a skill owns this; leave it out of AGENTS.md",
});

/** @hime5 agent-md-rules.agents-rules.structure-heading */
const STRUCTURE_HEADING =
  /structure|director(?:y|ies)|layout|^packages$|^workspaces$|構成|ディレクトリ|パッケージ一覧/iu;

/** @hime5 agent-md-rules.agents-rules.agents-no-structure */
export const agentsNoStructure: Rule = defineRule({
  meta: { description: "AGENTS.md has no repository structure or directory tree" },
  create: (context) => ({
    document: (): void => {
      const found = pipe(
        subHeadingsOf(context),
        Arr.filter(({ text }) => STRUCTURE_HEADING.test(text)),
      );
      for (const { node, text } of found) {
        context.report({
          node,
          message: `${text}: agents can list the files themselves, and a hand-kept list goes stale`,
        });
      }
    },
    codeBlock: (node): void => {
      if (TREE.test(context.textOf(node))) {
        context.report({ node, message: "Directory trees go stale; leave them out" });
      }
    },
  }),
});

/** @hime5 agent-md-rules.agents-rules.stack-option */
const StackHeadings = Names.pipe(Schema.withDecodingDefaultKey(Effect.succeed(STACK)));

/** @hime5 agent-md-rules.agents-rules.agents-stack-sentence */
export const agentsStackSentence: Rule = defineRule({
  meta: { description: "The tech stack section is one sentence" },
  options: Schema.Struct({ headings: StackHeadings }),
  create: (context) => ({
    document: (): void => {
      const tooLong = pipe(
        sectionNamed(context.options.headings)(context),
        Option.filter(
          ({ blocks }) =>
            blocks.length !== ONE ||
            pipe(
              Arr.head(blocks),
              Option.exists(
                (block) => block.type !== tag().paragraph || sentenceCount(plainText(block)) > ONE,
              ),
            ),
        ),
      );
      for (const section of Option.toArray(tooLong)) {
        context.report({
          node: section.heading.node,
          message: "State only the base stack in one sentence; lint rules and skills hold the rest",
        });
      }
    },
  }),
});

/** @hime5 agent-md-rules.agents-rules.japanese */
const JAPANESE = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;

const lineOf =
  (context: RuleContext) =>
  (node: MarkdownNode): number =>
    context.positionOf(node.start).line;

/** @hime5 agent-md-rules.agents-rules.agents-english */
export const agentsEnglish: Rule = defineRule({
  meta: { description: "AGENTS.md is written in English, which costs agents fewer tokens" },
  create: (context) => ({
    document: (): void => {
      const found = pipe(
        proseNodes(context),
        Arr.filter((node) => JAPANESE.test(context.textOf(node))),
        Arr.dedupeWith((left, right) => lineOf(context)(left) === lineOf(context)(right)),
      );
      for (const node of found) {
        context.report({ node, message: "Write AGENTS.md in English" });
      }
    },
  }),
});
