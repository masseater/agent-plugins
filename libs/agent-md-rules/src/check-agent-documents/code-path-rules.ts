import { join, parent, segments } from "@r_masseater/quinvaro";
import { defineRule, descendants, normalized, tag } from "@r_masseater/y8";
import { Array as Arr, Effect, Option, Schema, String as Str, pipe } from "effect";

import type { Rule, RuleContext } from "#/check-agent-documents/y8-types.ts";
import { scriptMentions } from "#/skill/index.ts";

import { skillPlaceOf } from "./skill-place.ts";

/** @hime5 agent-md-rules.code-path-rules.nested-segments */
const TWO = 2;

/** @hime5 agent-md-rules.code-path-rules.not-a-path */
const NOT_A_PATH = /[\s<>*{}$~:@#?=,;'"|\\]/u;

const isNestedPath = (text: string): boolean => segments(text).length >= TWO;

/** @hime5 agent-md-rules.code-path-rules.separator */
const SEPARATOR = "/";

/** @hime5 agent-md-rules.code-path-rules.export-prefix */
const EXPORT_PREFIX = "./";

/** @hime5 agent-md-rules.code-path-rules.root */
const ROOT = "";

const looksLikePath = (text: string): boolean =>
  isNestedPath(text) &&
  !NOT_A_PATH.test(text) &&
  !Str.startsWith(SEPARATOR)(text) &&
  !Str.startsWith(EXPORT_PREFIX)(text);

const basesOf = (file: string, fromRoot: boolean): readonly string[] => {
  const own = parent(file);
  if (fromRoot && own !== ROOT) {
    return [own, ROOT];
  }
  return [own];
};

const resolvedIn =
  (context: RuleContext, path: string) =>
  (base: string): Option.Option<string> => {
    const start = join(base)(Arr.headNonEmpty(segments(path)));
    return pipe(
      normalized(start),
      Option.filter(context.exists),
      Option.flatMap(() => normalized(join(base)(path))),
    );
  };

/** @hime5 agent-md-rules.code-path-rules.from-root-option */
const FromRoot = Schema.Boolean.pipe(Schema.withDecodingDefaultKey(Effect.succeed(true)));

/** @hime5 agent-md-rules.code-path-rules.code-path-exists */
export const codePathExists: Rule = defineRule({
  meta: {
    description:
      "A path in a code span that starts at an existing directory points to a file or directory in the repository",
    readsOtherFiles: true,
  },
  options: Schema.Struct({ fromRoot: FromRoot }),
  create: (context) => ({
    document: (): void => {
      const spans = pipe(
        descendants(context.root),
        Arr.filter((node) => node.type === tag().code),
        Arr.map((node) => ({ node, path: node.data.text })),
        Arr.filter(({ path }) => looksLikePath(path)),
      );
      for (const { node, path } of spans) {
        const candidates = pipe(
          basesOf(context.filename, context.options.fromRoot),
          Arr.flatMap((base) => Option.toArray(resolvedIn(context, path)(base))),
        );
        if (
          Arr.isReadonlyArrayNonEmpty(candidates) &&
          !pipe(candidates, Arr.some(context.exists))
        ) {
          context.report({ node, message: `Path ${path} does not exist` });
        }
      }
    },
  }),
});

/** @hime5 agent-md-rules.code-path-rules.scripts-part */
const SCRIPTS_PART = "scripts/";

/** @hime5 agent-md-rules.code-path-rules.scripts-directory */
const SCRIPTS_DIRECTORY = "scripts";

const scriptPartOf = (word: string): Option.Option<string> =>
  pipe(
    Str.indexOf(SCRIPTS_PART)(word),
    Option.map((index) => Str.slice(index)(word)),
  );

/** @hime5 agent-md-rules.code-path-rules.script-commands-outside-skill-md */
export const scriptCommandsOutsideSkillMd: Rule = defineRule({
  meta: {
    description: `A Markdown file of a skill other than SKILL.md holds a command that runs one of the skill's scripts, though Claude Code replaces \${CLAUDE_SKILL_DIR} only in SKILL.md`,
    readsOtherFiles: true,
  },
  create: (context) => ({
    document: (): void => {
      if (!Str.includes(SCRIPTS_DIRECTORY)(context.text)) {
        return;
      }
      for (const { root } of Option.toArray(skillPlaceOf(context))) {
        const found = pipe(
          scriptMentions(context.text),
          Arr.filter(({ kind }) => kind === "word"),
          Arr.flatMap((mention) =>
            pipe(
              scriptPartOf(mention.text),
              Option.filter((part) => context.exists(join(root)(part))),
              Option.map((part) => ({ mention, part })),
              Option.toArray,
            ),
          ),
        );
        for (const { mention, part } of found) {
          context.report({
            line: mention.line,
            column: mention.column,
            message: `${mention.text} runs ${part} from a file other than SKILL.md, where Claude Code does not replace \${CLAUDE_SKILL_DIR}. Write the command in SKILL.md as \${CLAUDE_SKILL_DIR}/${part}, and name the script here with a link instead.`,
          });
        }
      }
    },
  }),
});
