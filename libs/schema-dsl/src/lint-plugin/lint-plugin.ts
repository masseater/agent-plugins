import { Array as Arr, pipe } from "effect";
import type { Comment, Program } from "oxc-parser";

import { checkProgram } from "#/draft/index.ts";
import type { Language } from "#/language/index.ts";

/** @hime5 schema-dsl.lint-plugin.first-column */
const FIRST_COLUMN = 1;

/** @hime5 schema-dsl.lint-plugin.problem */
interface Problem {
  readonly message: string;
  readonly loc: { readonly line: number; readonly column: number };
}

/** @hime5 schema-dsl.lint-plugin.context */
export interface Context {
  readonly sourceCode: {
    readonly text: string;
    readonly ast: Program;
    readonly getAllComments: () => readonly Comment[];
  };
  readonly report: (problem: Problem) => void;
}

/** @hime5 schema-dsl.lint-plugin.plugin */
export interface LintPlugin {
  readonly meta: { readonly name: string };
  readonly rules: {
    readonly draft: { readonly create: (context: Context) => { readonly Program: () => void } };
  };
}

const problemsOf = <Root>(
  language: Language<Root>,
  { text, ast, getAllComments }: Context["sourceCode"],
): readonly Problem[] => {
  const { diagnostics } = checkProgram(language, text, {
    program: ast,
    comments: getAllComments(),
  });
  return pipe(
    diagnostics,
    Arr.map((found) => ({
      message: `${found.code} ${found.message}`,
      loc: { line: found.line, column: found.column - FIRST_COLUMN },
    })),
  );
};

export const lintPluginOf = <Root>(language: Language<Root>): LintPlugin => ({
  meta: { name: language.name },
  rules: {
    draft: {
      create: (context: Context): { readonly Program: () => void } => ({
        Program: (): void => {
          for (const problem of problemsOf(language, context.sourceCode)) {
            context.report(problem);
          }
        },
      }),
    },
  },
});
