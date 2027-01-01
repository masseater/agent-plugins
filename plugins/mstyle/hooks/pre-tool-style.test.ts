import { describe, expect, it } from "vite-plus/test";

import { GUARDED_TOOLS, OTHER_TOOLS } from "./lib/index.ts";

const matches = (pattern: string, tool: string): boolean => new RegExp(pattern, "u").test(tool);

describe("the tools of pre-tool-guard.ts and pre-tool-style.ts", () => {
  it.each([
    ["Bash", true],
    ["Edit", true],
    ["NotebookEdit", true],
    ["mcp__github__push_files", true],
    ["Read", false],
    ["BashOutput", false],
    ["Skill", false],
    ["mcp__github__get_file_contents", false],
    ["mcp__hearthbot__post_message", false],
  ])("gives %s to exactly one of them", (tool, guarded) => {
    expect([matches(GUARDED_TOOLS, tool), matches(OTHER_TOOLS, tool)]).toStrictEqual([
      guarded,
      !guarded,
    ]);
  });
});
