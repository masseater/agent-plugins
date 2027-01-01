import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, pipe } from "effect";

import { claudeToolInputOf } from "./tools.ts";

/** @hime5 agent-effect-plugins.test.antigravity-tools.read-case */
type ReadCase = Readonly<{ args: object; read: object }>;

/** @hime5 agent-effect-plugins.test.antigravity-tools.read-cases */
const READ_CASES: readonly ReadCase[] = [
  { args: { StartLine: 5, EndLine: 9 }, read: { file_path: "/a", offset: 5, limit: 5 } },
  { args: { StartLine: 5, EndLine: 5 }, read: { file_path: "/a", offset: 5, limit: 1 } },
  { args: { EndLine: 9 }, read: { file_path: "/a", limit: 9 } },
  { args: { StartLine: 5 }, read: { file_path: "/a", offset: 5 } },
  { args: { StartLine: 9, EndLine: 5 }, read: { file_path: "/a", offset: 9 } },
  { args: { StartLine: "5", EndLine: "9" }, read: { file_path: "/a" } },
  { args: { ByteOffset: 20 }, read: { file_path: "/a" } },
];

describe("claudeToolInputOf", () => {
  it("turns the lines of read_file into the offset and limit of Read", () => {
    const inputs = pipe(
      READ_CASES,
      Arr.map(({ args }) => claudeToolInputOf("read_file", { Path: "/a", ...args })),
    );

    expect(inputs).toStrictEqual(
      pipe(
        READ_CASES,
        Arr.map(({ read }) => read),
      ),
    );
  });
});
