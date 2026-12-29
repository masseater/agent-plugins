import { Array as Arr, Option, pipe } from "effect";
import { createCssVariablesTheme, createHighlighterCore } from "shiki/core";
import type { ThemedToken } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { bundledLanguages } from "shiki/langs";

import { el, escape, raw } from "#/document/index.ts";
import type { Html } from "#/document/index.ts";

/** @hime5 agent-visualize.markdown.highlight.theme-name */
const THEME_NAME = "tokens";
/** @hime5 agent-visualize.markdown.highlight.variable-prefix */
const VARIABLE_PREFIX = "--code-";
/** @hime5 agent-visualize.markdown.highlight.plain-color */
const PLAIN_COLOR = `var(${VARIABLE_PREFIX}foreground)`;
/** @hime5 agent-visualize.markdown.highlight.no-time-limit */
const NO_TIME_LIMIT = 0;
/** @hime5 agent-visualize.markdown.highlight.languages */
const LANGUAGES = [
  bundledLanguages.css,
  bundledLanguages.diff,
  bundledLanguages.go,
  bundledLanguages.html,
  bundledLanguages.javascript,
  bundledLanguages.json,
  bundledLanguages.jsonc,
  bundledLanguages.jsx,
  bundledLanguages.markdown,
  bundledLanguages.python,
  bundledLanguages.rust,
  bundledLanguages.shellscript,
  bundledLanguages.sql,
  bundledLanguages.toml,
  bundledLanguages.tsx,
  bundledLanguages.typescript,
  bundledLanguages.yaml,
];

/** @hime5 agent-visualize.markdown.highlight.highlighter */
const highlighter = await createHighlighterCore({
  themes: [
    createCssVariablesTheme({
      name: THEME_NAME,
      variablePrefix: VARIABLE_PREFIX,
      fontStyle: false,
    }),
  ],
  langs: LANGUAGES,
  engine: createJavaScriptRegexEngine(),
});

const tokenHtml = (token: ThemedToken): string => {
  const color = Option.fromNullishOr(token.color);
  if (Option.isNone(color) || color.value === PLAIN_COLOR) {
    return escape(token.content);
  }
  return el("span", { style: `color:${color.value}` }, token.content).html;
};

const lineHtml = (line: readonly ThemedToken[]): string =>
  pipe(line, Arr.map(tokenHtml), Arr.join(""));

export const highlightable = (): readonly string[] => highlighter.getLoadedLanguages();

export const highlight = (lang: string, code: string): Option.Option<Html> => {
  if (!Arr.contains(highlightable(), lang)) {
    return Option.none();
  }
  const lines = highlighter.codeToTokensBase(code, {
    lang,
    theme: THEME_NAME,
    tokenizeTimeLimit: NO_TIME_LIMIT,
  });
  const html = pipe(lines, Arr.map(lineHtml), Arr.join("\n"));
  return Option.some(raw(html));
};
