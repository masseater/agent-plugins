/** @hime5 plamo-ja.hooks.lib.tool-input.translated-fields */
export const TRANSLATED_FIELDS: Readonly<Record<string, readonly string[]>> = {
  AskUserQuestion: [
    "questions[].question",
    "questions[].options[].label",
    "questions[].options[].description",
  ],
  mcp__hearthbot__post_message: ["text"],
  mcp__hearthbot__edit_message: ["text"],
  mcp__hearthbot__update_progress_checklist: ["text"],
};
