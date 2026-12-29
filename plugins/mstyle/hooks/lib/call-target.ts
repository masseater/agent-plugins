import { Array as Arr, Option, Predicate, Record as Rec, String as Str, pipe } from "effect";

import type { ToolCall } from "./tool-call.ts";

/** @hime5 mstyle.hooks.lib.call-target.file-tools */
const FILE_TOOLS: ReadonlySet<string> = new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]);

const resolvedSegments = (segments: readonly string[]): readonly string[] => {
  const resolved: string[] = [];
  for (const segment of segments) {
    if (segment === ".." && Option.exists(Arr.last(resolved), (last) => last !== "..")) {
      resolved.pop();
    } else if (segment !== ".") {
      resolved.push(segment);
    }
  }
  return resolved;
};

export const pathSegments = (file: string): readonly string[] =>
  pipe(
    file,
    Str.replaceAll("\\", "/"),
    Str.split("/"),
    Arr.filter(Str.isNonEmpty),
    resolvedSegments,
  );

export const commandOf = ({ toolName, toolInput }: ToolCall): Option.Option<string> =>
  pipe(
    Rec.get(toolInput, "command"),
    Option.filter(Predicate.isString),
    Option.filter(() => toolName === "Bash"),
  );

const filePathOf = (toolInput: ToolCall["toolInput"]): Option.Option<string> =>
  pipe(
    Rec.get(toolInput, "file_path"),
    Option.orElse(() => Rec.get(toolInput, "notebook_path")),
    Option.filter(Predicate.isString),
  );

export const editedFile = ({ toolName, toolInput }: ToolCall): Option.Option<string> =>
  pipe(
    filePathOf(toolInput),
    Option.filter(() => FILE_TOOLS.has(toolName)),
  );
