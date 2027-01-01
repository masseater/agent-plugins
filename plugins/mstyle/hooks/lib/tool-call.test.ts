import { describe, expect, it } from "vite-plus/test";

import { fieldsOf, toolCallOf } from "./tool-call.ts";

describe("fieldsOf", () => {
  it("gives no fields for a value that is not a record", () => {
    expect(fieldsOf({ count: 1 })).toStrictEqual({ count: 1 });
    expect(fieldsOf("text")).toStrictEqual({});
  });
});

describe("toolCallOf", () => {
  it("names the tool and its input", () => {
    expect(toolCallOf({ tool_name: "Bash", tool_input: { command: "ls" } })).toStrictEqual({
      toolName: "Bash",
      toolInput: { command: "ls" },
    });
  });
});
