import { stringsIn } from "@r_masseater/quinvaro";
import { Array as Arr, Boolean as Bool, Effect, Path, String as Str, pipe } from "effect";

import { OWN_FOLDER, projectFiles } from "./place.ts";
import { isTool } from "./recording/index.ts";
import type { Event } from "./recording/index.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mentions.quotes */
const QUOTES = ["'", '"', "`"];
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mentions.spaces */
const SPACES = [" ", "\n", "\t"];
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mentions.operators */
const OPERATORS = [";", "&", "|", "<", ">", "(", ")", "{", "}", "*", "?", "\\", ","];
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mentions.line-end */
const LINE_END = "\n";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mentions.parent */
const PARENT = "..";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.mentions.closing-offset */
const CLOSING_OFFSET = -1;

const upTo = (ends: readonly string[], text: string): string =>
  pipe(
    Arr.fromIterable(text),
    Arr.takeWhile((char) => !Arr.contains(ends, char)),
    Arr.join(""),
  );

const nameAfter = (before: string, text: string): string => {
  const quote = Str.slice(CLOSING_OFFSET)(before);
  return Bool.match(Arr.contains(QUOTES, quote), {
    onTrue: () => upTo([quote, LINE_END], text),
    onFalse: () => upTo([...QUOTES, ...SPACES, ...OPERATORS], text),
  });
};

const namesInText =
  (root: string) =>
  (text: string): readonly string[] => {
    const parts = Str.split(`${root}/`)(text);
    return pipe(
      Arr.zip(parts, Arr.tailNonEmpty(parts)),
      Arr.map(([before, after]) => nameAfter(before, after)),
    );
  };

/** @internal */
export const mentionedFiles = Effect.fn(function* mentionedFiles(events: readonly Event[]) {
  const path = yield* Path.Path;
  const root = yield* projectFiles;
  return pipe(
    events,
    Arr.filter(isTool),
    Arr.filter(({ failed }) => !failed),
    Arr.flatMap(({ input }) => stringsIn(input)),
    Arr.flatMap(namesInText(root)),
    Arr.map((name) => path.relative(root, path.join(root, name))),
    Arr.filter(Str.isNonEmpty),
    Arr.filter((name) => !Str.startsWith(PARENT)(name) && !Str.startsWith(OWN_FOLDER)(name)),
    Arr.dedupe,
  );
});
