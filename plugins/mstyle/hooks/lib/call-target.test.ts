import { Option } from "effect";
import { describe, expect, it } from "vite-plus/test";

import { commandOf, editedFile, pathSegments } from "./call-target.ts";

describe("pathSegments", () => {
  it("settles dots and reads both kinds of separator", () => {
    expect(pathSegments(String.raw`/r/./a/../.git\hooks/x`)).toStrictEqual([
      "r",
      ".git",
      "hooks",
      "x",
    ]);
    expect(pathSegments("../a")).toStrictEqual(["..", "a"]);
  });
});

describe("commandOf", () => {
  it("gives the command of Bash only", () => {
    expect(commandOf({ toolName: "Bash", toolInput: { command: "ls" } })).toStrictEqual(
      Option.some("ls"),
    );
    expect(commandOf({ toolName: "Read", toolInput: { command: "ls" } })).toStrictEqual(
      Option.none(),
    );
    expect(commandOf({ toolName: "Bash", toolInput: { command: ["ls"] } })).toStrictEqual(
      Option.none(),
    );
  });
});

describe("editedFile", () => {
  it("gives the file of a tool that writes", () => {
    expect(editedFile({ toolName: "Edit", toolInput: { file_path: "/a" } })).toStrictEqual(
      Option.some("/a"),
    );
    expect(
      editedFile({ toolName: "NotebookEdit", toolInput: { notebook_path: "/b" } }),
    ).toStrictEqual(Option.some("/b"));
    expect(editedFile({ toolName: "Read", toolInput: { file_path: "/a" } })).toStrictEqual(
      Option.none(),
    );
  });
});
