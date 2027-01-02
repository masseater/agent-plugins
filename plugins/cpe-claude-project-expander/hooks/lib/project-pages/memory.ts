import { Boolean as Bool, Option, Schema, String as Str, pipe } from "effect";

import { inputText, resultText } from "#hooks/lib/recording/index.ts";
import type { ToolEvent } from "#hooks/lib/recording/index.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.memory.memory-tools */
const MEMORY_TOOLS = "mcp__memory__memory_";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.memory.private-folder */
const PRIVATE_FOLDER = "/account/";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.memory.new */
const NEW = "new";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.memory.start */
const START = 0;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.memory.edit-schema */
export const EditSchema = Schema.Struct({
  at: Schema.String,
  from: Schema.String,
  to: Schema.String,
  old: Schema.optionalKey(Schema.String),
  text: Schema.String,
});
export type Edit = typeof EditSchema.Type;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.memory.whole */
export interface Whole {
  readonly kind: "whole";
  readonly path: string;
  readonly at: string;
  readonly version: string;
  readonly text: string;
  readonly updated?: string;
}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.memory.edited */
interface Edited {
  readonly kind: "edit";
  readonly path: string;
  readonly edit: Edit;
}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.memory.deleted */
export interface Deleted {
  readonly kind: "delete";
  readonly path: string;
  readonly at: string;
}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.memory.change */
export type Change = Whole | Edited | Deleted;

export const halves = (text: string, mark: string): Option.Option<readonly [string, string]> =>
  Option.map(Str.indexOf(mark)(text), (start) => [
    Str.slice(START, start)(text),
    Str.slice(start + mark.length)(text),
  ]);

const between = (text: string, mark: string): Option.Option<string> =>
  pipe(
    halves(text, mark),
    Option.flatMap(([, after]) => halves(after, "]")),
    Option.map(([found]) => found),
  );

const versionIn = (text: string): Option.Option<string> => between(text, "[version: ");

const wholeOf = (event: ToolEvent, path: string, text: string): Option.Option<Change> =>
  Option.map(versionIn(resultText(event.result)), (version) => ({
    kind: "whole",
    path,
    at: event.at,
    version,
    text,
  }));

const readOf = (event: ToolEvent, path: string): Option.Option<Change> => {
  const text = resultText(event.result);
  const [header, body] = Option.getOrElse(halves(text, "\n"), () => [text, ""] as const);
  const updated = Option.getOrElse(between(header, "[updated: "), () => event.at);
  return Option.map(versionIn(header), (version) => ({
    kind: "whole",
    path,
    at: event.at,
    updated,
    version,
    text: body,
  }));
};

const editOf = (
  event: ToolEvent,
  path: string,
  part: Pick<Edit, "old" | "text">,
): Option.Option<Change> => {
  const to = versionIn(resultText(event.result));
  const from = inputText(event, "if_version");
  if (Option.isNone(from) || Option.isNone(to)) {
    return Option.none();
  }
  const edit = { at: event.at, from: from.value, to: to.value, ...part };
  return Option.some({ kind: "edit", path, edit });
};

const appendOf = (event: ToolEvent, path: string, text: string): Option.Option<Change> =>
  pipe(
    inputText(event, "if_version"),
    Option.contains(NEW),
    Bool.match({
      onTrue: () => wholeOf(event, path, text),
      onFalse: () => editOf(event, path, { text }),
    }),
  );

const replaceOf = (event: ToolEvent, path: string): Option.Option<Change> =>
  Option.flatMap(inputText(event, "old_str"), (old) =>
    editOf(event, path, {
      old,
      text: Option.getOrElse(inputText(event, "new_str"), () => ""),
    }),
  );

const changeAt = (event: ToolEvent, path: string): Option.Option<Change> => {
  const text = Option.getOrElse(inputText(event, "content"), () => "");
  switch (Str.slice(MEMORY_TOOLS.length)(event.name)) {
    case "read": {
      return readOf(event, path);
    }
    case "write": {
      return wholeOf(event, path, text);
    }
    case "append": {
      return appendOf(event, path, text);
    }
    case "str_replace": {
      return replaceOf(event, path);
    }
    case "delete": {
      return Option.some({ kind: "delete", path, at: event.at });
    }
    default: {
      return Option.none();
    }
  }
};

export const changeOf = (event: ToolEvent): Option.Option<Change> => {
  if (event.failed || !Str.startsWith(MEMORY_TOOLS)(event.name)) {
    return Option.none();
  }
  return pipe(
    inputText(event, "path"),
    Option.filter((path) => Str.startsWith("/")(path) && !Str.startsWith(PRIVATE_FOLDER)(path)),
    Option.flatMap((path) => changeAt(event, path)),
  );
};
